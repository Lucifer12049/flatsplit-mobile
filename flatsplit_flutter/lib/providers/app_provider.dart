import 'package:flutter/material.dart';
import 'package:firebase_database/firebase_database.dart';

class AppProvider with ChangeNotifier {
  final DatabaseReference _db = FirebaseDatabase.instance.ref();
  int? _currentUser;
  List<String> _members = [];
  Map<String, String> _memberPins = {};
  List<Map<String, dynamic>> _expenses = [];
  List<Map<String, dynamic>> _dues = [];
  List<Map<String, dynamic>> _reminders = [];
  bool _isLoading = true;

  // Getters
  int? get currentUser => _currentUser;
  List<String> get members => _members;
  Map<String, String> get memberPins => _memberPins;
  List<Map<String, dynamic>> get expenses => _expenses;
  List<Map<String, dynamic>> get dues => _dues;
  List<Map<String, dynamic>> get reminders => _reminders;
  bool get isLoading => _isLoading;
  bool get isAdmin => _currentUser == 0;

  AppProvider() {
    _initializeData();
  }

  void _initializeData() async {
    // Listen to members
    _db.child('members').onValue.listen((event) {
      final data = event.snapshot.value as List<dynamic>?;
      if (data != null) {
        _members = data.map((e) => e.toString()).toList();
        notifyListeners();
      }
    });

    // Listen to member pins
    _db.child('member_pins').onValue.listen((event) {
      final data = event.snapshot.value as Map<dynamic, dynamic>?;
      if (data != null) {
        _memberPins = data.map((key, value) => MapEntry(key.toString(), value.toString()));
        notifyListeners();
      }
    });

    // Listen to expenses
    _db.child('expenses').onValue.listen((event) {
      final data = event.snapshot.value as Map<dynamic, dynamic>?;
      if (data != null) {
        _expenses = data.entries.map((entry) {
          final value = entry.value as Map<dynamic, dynamic>;
          return {
            'id': entry.key,
            ...value.map((k, v) => MapEntry(k.toString(), v)),
          };
        }).toList();
        notifyListeners();
      } else {
        _expenses = [];
        notifyListeners();
      }
    });

    // Listen to dues
    _db.child('dues').onValue.listen((event) {
      final data = event.snapshot.value as Map<dynamic, dynamic>?;
      if (data != null) {
        _dues = data.entries.map((entry) {
          final value = entry.value as Map<dynamic, dynamic>;
          return {
            'id': entry.key,
            ...value.map((k, v) => MapEntry(k.toString(), v)),
          };
        }).toList();
        notifyListeners();
      } else {
        _dues = [];
        notifyListeners();
      }
    });

    // Listen to reminders
    _db.child('reminders').onValue.listen((event) {
      final data = event.snapshot.value as Map<dynamic, dynamic>?;
      if (data != null) {
        _reminders = data.entries.map((entry) {
          final value = entry.value as Map<dynamic, dynamic>;
          return {
            'id': entry.key,
            ...value.map((k, v) => MapEntry(k.toString(), v)),
          };
        }).toList();
        notifyListeners();
      } else {
        _reminders = [];
        notifyListeners();
      }
    });

    _isLoading = false;
    notifyListeners();
  }

  // Login methods
  void login(int userIndex) {
    _currentUser = userIndex;
    notifyListeners();
  }

  void logout() {
    _currentUser = null;
    notifyListeners();
  }

  // PIN management
  Future<void> changePin(String newPin) async {
    if (_currentUser == null || _currentUser! < 0) return;
    await _db.child('member_pins').child(_currentUser.toString()).set(newPin);
  }

  // Expense management
  Future<void> addExpense(Map<String, dynamic> expense) async {
    await _db.child('expenses').push().set(expense);
  }

  Future<void> deleteExpense(String expenseId) async {
    await _db.child('expenses').child(expenseId).remove();
  }

  // Due management
  Future<void> addDue(Map<String, dynamic> due) async {
    await _db.child('dues').push().set(due);
  }

  Future<void> markDuePaid(String dueId) async {
    await _db.child('dues').child(dueId).child('paid').set(true);
  }

  Future<void> deleteDue(String dueId) async {
    await _db.child('dues').child(dueId).remove();
  }

  // Reminder management
  Future<void> addReminder(Map<String, dynamic> reminder) async {
    await _db.child('reminders').push().set(reminder);
  }

  Future<void> deleteReminder(String reminderId) async {
    await _db.child('reminders').child(reminderId).remove();
  }

  // Balance calculation
  double getBalance(int userIndex) {
    double balance = 0.0;

    // Calculate from expenses
    for (var expense in _expenses) {
      final amount = double.tryParse(expense['amount'].toString()) ?? 0.0;
      final paidBy = int.tryParse(expense['paidBy'].toString()) ?? -1;
      final splitMode = expense['splitMode'] ?? 'equal';

      if (paidBy == userIndex) {
        // User paid, so they get credit
        balance += amount;
      }

      // Subtract user's share
      if (splitMode == 'equal' && _members.isNotEmpty) {
        balance -= amount / _members.length;
      } else if (splitMode == 'custom') {
        final splits = expense['splits'] as List<dynamic>? ?? [];
        if (userIndex < splits.length) {
          final userShare = double.tryParse(splits[userIndex].toString()) ?? 0.0;
          balance -= userShare;
        }
      }
    }

    // Calculate from dues
    for (var due in _dues) {
      if (due['paid'] == true) continue;
      final amount = double.tryParse(due['amount'].toString()) ?? 0.0;
      final fromUser = int.tryParse(due['fromUser'].toString()) ?? -1;
      final toUser = int.tryParse(due['toUser'].toString()) ?? -1;

      if (fromUser == userIndex) {
        balance -= amount;
      } else if (toUser == userIndex) {
        balance += amount;
      }
    }

    return balance;
  }
}
