import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../providers/app_provider.dart';

class HistoryScreen extends StatefulWidget {
  const HistoryScreen({Key? key}) : super(key: key);

  @override
  State<HistoryScreen> createState() => _HistoryScreenState();
}

class _HistoryScreenState extends State<HistoryScreen> {
  String _selectedCategory = 'All';
  String _sortBy = 'date';

  @override
  Widget build(BuildContext context) {
    return Consumer<AppProvider>(
      builder: (context, appProvider, _) {
        final categories = ['All', ...appProvider.expenses
            .map((e) => e['category'] as String)
            .toSet()
            .toList()];

        var filteredExpenses = appProvider.expenses.where((expense) {
          if (_selectedCategory != 'All') {
            return expense['category'] == _selectedCategory;
          }
          return true;
        }).toList();

        // Sort expenses
        filteredExpenses.sort((a, b) {
          switch (_sortBy) {
            case 'amount':
              final aAmount = double.tryParse(a['amount'].toString()) ?? 0.0;
              final bAmount = double.tryParse(b['amount'].toString()) ?? 0.0;
              return bAmount.compareTo(aAmount);
            case 'category':
              return (a['category'] as String).compareTo(b['category'] as String);
            default: // date
              final aTime = int.tryParse(a['timestamp'].toString()) ?? 0;
              final bTime = int.tryParse(b['timestamp'].toString()) ?? 0;
              return bTime.compareTo(aTime);
          }
        });

        return Scaffold(
          appBar: AppBar(
            title: const Text('Expense History'),
          ),
          body: Column(
            children: [
              // Filters
              Container(
                padding: const EdgeInsets.all(16.0),
                color: const Color(0xFF1a1a1a),
                child: Row(
                  children: [
                    Expanded(
                      child: DropdownButtonFormField<String>(
                        value: _selectedCategory,
                        decoration: const InputDecoration(
                          labelText: 'Category',
                          contentPadding: EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                        ),
                        items: categories.map((category) {
                          return DropdownMenuItem(
                            value: category,
                            child: Text(category),
                          );
                        }).toList(),
                        onChanged: (value) {
                          setState(() {
                            _selectedCategory = value!;
                          });
                        },
                      ),
                    ),
                    const SizedBox(width: 16),
                    Expanded(
                      child: DropdownButtonFormField<String>(
                        value: _sortBy,
                        decoration: const InputDecoration(
                          labelText: 'Sort By',
                          contentPadding: EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                        ),
                        items: const [
                          DropdownMenuItem(value: 'date', child: Text('Date')),
                          DropdownMenuItem(value: 'amount', child: Text('Amount')),
                          DropdownMenuItem(value: 'category', child: Text('Category')),
                        ],
                        onChanged: (value) {
                          setState(() {
                            _sortBy = value!;
                          });
                        },
                      ),
                    ),
                  ],
                ),
              ),

              // Expense List
              Expanded(
                child: filteredExpenses.isEmpty
                    ? const Center(
                        child: Text(
                          'No expenses found',
                          style: TextStyle(color: Colors.grey),
                        ),
                      )
                    : ListView.builder(
                        itemCount: filteredExpenses.length,
                        itemBuilder: (context, index) {
                          final expense = filteredExpenses[index];
                          return _buildExpenseCard(context, expense, appProvider);
                        },
                      ),
              ),
            ],
          ),
        );
      },
    );
  }

  Widget _buildExpenseCard(BuildContext context, Map<String, dynamic> expense, AppProvider appProvider) {
    final amount = double.tryParse(expense['amount'].toString()) ?? 0.0;
    final description = expense['description'] ?? '';
    final category = expense['category'] ?? '';
    final payMode = expense['payMode'] ?? '';
    final paidByIndex = int.tryParse(expense['paidBy'].toString()) ?? -1;
    final paidBy = paidByIndex >= 0 && paidByIndex < appProvider.members.length
        ? appProvider.members[paidByIndex]
        : 'Unknown';
    final timestamp = int.tryParse(expense['timestamp'].toString()) ?? 0;
    final date = DateTime.fromMillisecondsSinceEpoch(timestamp);
    final expenseId = expense['id'];

    return Card(
      color: const Color(0xFF1a1a1a),
      margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
      child: ExpansionTile(
        title: Row(
          children: [
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    description,
                    style: const TextStyle(
                      color: Colors.white,
                      fontWeight: FontWeight.w500,
                    ),
                  ),
                  Text(
                    '₹${amount.toStringAsFixed(2)} • $category',
                    style: const TextStyle(
                      color: Colors.grey,
                      fontSize: 12,
                    ),
                  ),
                ],
              ),
            ),
            Text(
              '₹${amount.toStringAsFixed(2)}',
              style: const TextStyle(
                color: Color(0xFF74c45a),
                fontWeight: FontWeight.bold,
                fontSize: 16,
              ),
            ),
          ],
        ),
        subtitle: Text(
          '${date.day}/${date.month}/${date.year} • Paid by $paidBy',
          style: const TextStyle(color: Colors.grey, fontSize: 12),
        ),
        children: [
          Padding(
            padding: const EdgeInsets.all(16.0),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('Payment Method: $payMode', style: const TextStyle(color: Colors.white)),
                const SizedBox(height: 8),
                Text('Split Mode: ${expense['splitMode'] ?? 'equal'}', style: const TextStyle(color: Colors.white)),
                if (expense['splitMode'] == 'custom' && expense['splits'] != null) ...[
                  const SizedBox(height: 8),
                  const Text('Custom Splits:', style: TextStyle(color: Colors.white)),
                  ...(expense['splits'] as List<dynamic>).asMap().entries.map((entry) {
                    final memberIndex = entry.key;
                    final splitAmount = double.tryParse(entry.value.toString()) ?? 0.0;
                    final memberName = memberIndex < appProvider.members.length
                        ? appProvider.members[memberIndex]
                        : 'Unknown';
                    return Text(
                      '$memberName: ₹${splitAmount.toStringAsFixed(2)}',
                      style: const TextStyle(color: Colors.grey, fontSize: 12),
                    );
                  }),
                ],
                const SizedBox(height: 16),
                if (appProvider.isAdmin)
                  ElevatedButton(
                    onPressed: () => _deleteExpense(context, expenseId, appProvider),
                    style: ElevatedButton.styleFrom(
                      backgroundColor: Colors.red,
                      foregroundColor: Colors.white,
                    ),
                    child: const Text('Delete Expense'),
                  ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  void _deleteExpense(BuildContext context, String expenseId, AppProvider appProvider) {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Delete Expense'),
        content: const Text('Are you sure you want to delete this expense?'),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Cancel'),
          ),
          TextButton(
            onPressed: () async {
              try {
                await appProvider.deleteExpense(expenseId);
                Navigator.pop(context);
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(content: Text('Expense deleted')),
                );
              } catch (e) {
                ScaffoldMessenger.of(context).showSnackBar(
                  SnackBar(content: Text('Error deleting expense: $e')),
                );
              }
            },
            child: const Text('Delete', style: TextStyle(color: Colors.red)),
          ),
        ],
      ),
    );
  }
}
