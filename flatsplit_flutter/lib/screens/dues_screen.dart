import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../providers/app_provider.dart';

class DuesScreen extends StatefulWidget {
  const DuesScreen({Key? key}) : super(key: key);

  @override
  State<DuesScreen> createState() => _DuesScreenState();
}

class _DuesScreenState extends State<DuesScreen> {
  final _dueFormKey = GlobalKey<FormState>();
  final _reminderFormKey = GlobalKey<FormState>();
  final _amountController = TextEditingController();
  final _descriptionController = TextEditingController();
  final _reminderDescriptionController = TextEditingController();

  int _fromUser = 0;
  int _toUser = 1;

  @override
  Widget build(BuildContext context) {
    return Consumer<AppProvider>(
      builder: (context, appProvider, _) {
        return DefaultTabController(
          length: 2,
          child: Scaffold(
            appBar: AppBar(
              title: const Text('Dues & Reminders'),
              bottom: const TabBar(
                tabs: [
                  Tab(text: 'Dues'),
                  Tab(text: 'Reminders'),
                ],
              ),
            ),
            body: TabBarView(
              children: [
                // Dues Tab
                _buildDuesTab(appProvider),

                // Reminders Tab
                _buildRemindersTab(appProvider),
              ],
            ),
          ),
        );
      },
    );
  }

  Widget _buildDuesTab(AppProvider appProvider) {
    final unpaidDues = appProvider.dues.where((due) => due['paid'] != true).toList();

    return Column(
      children: [
        // Add Due Form (Admin only)
        if (appProvider.isAdmin) _buildAddDueForm(appProvider),

        // Dues List
        Expanded(
          child: unpaidDues.isEmpty
              ? const Center(
                  child: Text(
                    'No unpaid dues',
                    style: TextStyle(color: Colors.grey),
                  ),
                )
              : ListView.builder(
                  itemCount: unpaidDues.length,
                  itemBuilder: (context, index) {
                    final due = unpaidDues[index];
                    return _buildDueCard(context, due, appProvider);
                  },
                ),
        ),
      ],
    );
  }

  Widget _buildAddDueForm(AppProvider appProvider) {
    return Card(
      color: const Color(0xFF1a1a1a),
      margin: const EdgeInsets.all(16.0),
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Form(
          key: _dueFormKey,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text(
                'Add Due',
                style: TextStyle(
                  fontSize: 18,
                  fontWeight: FontWeight.w500,
                  color: Colors.white,
                ),
              ),
              const SizedBox(height: 16),

              // Amount
              TextFormField(
                controller: _amountController,
                decoration: const InputDecoration(
                  labelText: 'Amount (₹)',
                  hintText: '0.00',
                ),
                keyboardType: TextInputType.number,
                validator: (value) {
                  if (value == null || value.isEmpty) {
                    return 'Please enter amount';
                  }
                  if (double.tryParse(value) == null) {
                    return 'Please enter valid amount';
                  }
                  return null;
                },
              ),

              const SizedBox(height: 16),

              // Description
              TextFormField(
                controller: _descriptionController,
                decoration: const InputDecoration(
                  labelText: 'Description',
                  hintText: 'What is this due for?',
                ),
                validator: (value) {
                  if (value == null || value.isEmpty) {
                    return 'Please enter description';
                  }
                  return null;
                },
              ),

              const SizedBox(height: 16),

              // From User
              DropdownButtonFormField<int>(
                value: _fromUser,
                decoration: const InputDecoration(
                  labelText: 'From (Owes money)',
                ),
                items: List.generate(appProvider.members.length, (index) {
                  return DropdownMenuItem(
                    value: index,
                    child: Text(appProvider.members[index]),
                  );
                }),
                onChanged: (value) {
                  setState(() {
                    _fromUser = value!;
                  });
                },
              ),

              const SizedBox(height: 16),

              // To User
              DropdownButtonFormField<int>(
                value: _toUser,
                decoration: const InputDecoration(
                  labelText: 'To (Receives money)',
                ),
                items: List.generate(appProvider.members.length, (index) {
                  return DropdownMenuItem(
                    value: index,
                    child: Text(appProvider.members[index]),
                  );
                }),
                onChanged: (value) {
                  setState(() {
                    _toUser = value!;
                  });
                },
              ),

              const SizedBox(height: 16),

              // Submit Button
              ElevatedButton(
                onPressed: () => _addDue(appProvider),
                style: ElevatedButton.styleFrom(
                  backgroundColor: const Color(0xFF74c45a),
                  foregroundColor: Colors.white,
                  minimumSize: const Size(double.infinity, 40),
                ),
                child: const Text('Add Due'),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildDueCard(BuildContext context, Map<String, dynamic> due, AppProvider appProvider) {
    final amount = double.tryParse(due['amount'].toString()) ?? 0.0;
    final description = due['description'] ?? '';
    final fromUserIndex = int.tryParse(due['fromUser'].toString()) ?? -1;
    final toUserIndex = int.tryParse(due['toUser'].toString()) ?? -1;
    final fromUser = fromUserIndex >= 0 && fromUserIndex < appProvider.members.length
        ? appProvider.members[fromUserIndex]
        : 'Unknown';
    final toUser = toUserIndex >= 0 && toUserIndex < appProvider.members.length
        ? appProvider.members[toUserIndex]
        : 'Unknown';
    final dueId = due['id'];

    return Card(
      color: const Color(0xFF1a1a1a),
      margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
      child: ListTile(
        title: Text(
          description,
          style: const TextStyle(color: Colors.white),
        ),
        subtitle: Text(
          '$fromUser owes $toUser',
          style: const TextStyle(color: Colors.grey),
        ),
        trailing: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          crossAxisAlignment: CrossAxisAlignment.end,
          children: [
            Text(
              '₹${amount.toStringAsFixed(2)}',
              style: const TextStyle(
                color: Colors.red,
                fontWeight: FontWeight.bold,
                fontSize: 16,
              ),
            ),
            if (appProvider.isAdmin)
              TextButton(
                onPressed: () => _markDuePaid(context, dueId, appProvider),
                child: const Text('Mark Paid'),
              ),
          ],
        ),
      ),
    );
  }

  Widget _buildRemindersTab(AppProvider appProvider) {
    return Column(
      children: [
        // Add Reminder Form (Admin only)
        if (appProvider.isAdmin) _buildAddReminderForm(appProvider),

        // Reminders List
        Expanded(
          child: appProvider.reminders.isEmpty
              ? const Center(
                  child: Text(
                    'No reminders',
                    style: TextStyle(color: Colors.grey),
                  ),
                )
              : ListView.builder(
                  itemCount: appProvider.reminders.length,
                  itemBuilder: (context, index) {
                    final reminder = appProvider.reminders[index];
                    return _buildReminderCard(context, reminder, appProvider);
                  },
                ),
        ),
      ],
    );
  }

  Widget _buildAddReminderForm(AppProvider appProvider) {
    return Card(
      color: const Color(0xFF1a1a1a),
      margin: const EdgeInsets.all(16.0),
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Form(
          key: _reminderFormKey,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text(
                'Add Reminder',
                style: TextStyle(
                  fontSize: 18,
                  fontWeight: FontWeight.w500,
                  color: Colors.white,
                ),
              ),
              const SizedBox(height: 16),

              // Description
              TextFormField(
                controller: _reminderDescriptionController,
                decoration: const InputDecoration(
                  labelText: 'Reminder Description',
                  hintText: 'What should be remembered?',
                ),
                validator: (value) {
                  if (value == null || value.isEmpty) {
                    return 'Please enter description';
                  }
                  return null;
                },
              ),

              const SizedBox(height: 16),

              // Submit Button
              ElevatedButton(
                onPressed: () => _addReminder(appProvider),
                style: ElevatedButton.styleFrom(
                  backgroundColor: const Color(0xFF74c45a),
                  foregroundColor: Colors.white,
                  minimumSize: const Size(double.infinity, 40),
                ),
                child: const Text('Add Reminder'),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildReminderCard(BuildContext context, Map<String, dynamic> reminder, AppProvider appProvider) {
    final description = reminder['description'] ?? '';
    final timestamp = int.tryParse(reminder['timestamp'].toString()) ?? 0;
    final date = DateTime.fromMillisecondsSinceEpoch(timestamp);
    final reminderId = reminder['id'];

    return Card(
      color: const Color(0xFF1a1a1a),
      margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
      child: ListTile(
        title: Text(
          description,
          style: const TextStyle(color: Colors.white),
        ),
        subtitle: Text(
          '${date.day}/${date.month}/${date.year}',
          style: const TextStyle(color: Colors.grey),
        ),
        trailing: appProvider.isAdmin
            ? IconButton(
                icon: const Icon(Icons.delete, color: Colors.red),
                onPressed: () => _deleteReminder(context, reminderId, appProvider),
              )
            : null,
      ),
    );
  }

  void _addDue(AppProvider appProvider) async {
    if (!_dueFormKey.currentState!.validate()) return;

    final amount = double.parse(_amountController.text);
    final description = _descriptionController.text;

    final due = {
      'amount': amount,
      'description': description,
      'fromUser': _fromUser,
      'toUser': _toUser,
      'paid': false,
      'timestamp': DateTime.now().millisecondsSinceEpoch,
    };

    try {
      await appProvider.addDue(due);
      _amountController.clear();
      _descriptionController.clear();
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Due added successfully')),
      );
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Error adding due: $e')),
      );
    }
  }

  void _markDuePaid(BuildContext context, String dueId, AppProvider appProvider) async {
    try {
      await appProvider.markDuePaid(dueId);
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Due marked as paid')),
      );
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Error marking due as paid: $e')),
      );
    }
  }

  void _addReminder(AppProvider appProvider) async {
    if (!_reminderFormKey.currentState!.validate()) return;

    final description = _reminderDescriptionController.text;

    final reminder = {
      'description': description,
      'timestamp': DateTime.now().millisecondsSinceEpoch,
    };

    try {
      await appProvider.addReminder(reminder);
      _reminderDescriptionController.clear();
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Reminder added successfully')),
      );
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Error adding reminder: $e')),
      );
    }
  }

  void _deleteReminder(BuildContext context, String reminderId, AppProvider appProvider) async {
    try {
      await appProvider.deleteReminder(reminderId);
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Reminder deleted')),
      );
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Error deleting reminder: $e')),
      );
    }
  }

  @override
  void dispose() {
    _amountController.dispose();
    _descriptionController.dispose();
    _reminderDescriptionController.dispose();
    super.dispose();
  }
}
