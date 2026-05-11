import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../providers/app_provider.dart';

class SummaryScreen extends StatelessWidget {
  const SummaryScreen({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return Consumer<AppProvider>(
      builder: (context, appProvider, _) {
        final balances = List.generate(appProvider.members.length, (index) => appProvider.getBalance(index));
        final settlements = _calculateSettlements(balances);

        return Scaffold(
          appBar: AppBar(
            title: const Text('Summary & Settlements'),
          ),
          body: ListView(
            padding: const EdgeInsets.all(16.0),
            children: [
              // Total Expenses
              Card(
                color: const Color(0xFF1a1a1a),
                child: Padding(
                  padding: const EdgeInsets.all(16.0),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text(
                        'Total Expenses',
                        style: TextStyle(
                          fontSize: 18,
                          fontWeight: FontWeight.w500,
                          color: Colors.white,
                        ),
                      ),
                      const SizedBox(height: 8),
                      Text(
                        '₹${_calculateTotalExpenses(appProvider).toStringAsFixed(2)}',
                        style: const TextStyle(
                          fontSize: 24,
                          fontWeight: FontWeight.bold,
                          color: Color(0xFF74c45a),
                        ),
                      ),
                    ],
                  ),
                ),
              ),

              const SizedBox(height: 24),

              // Individual Balances
              const Text(
                'Individual Balances',
                style: TextStyle(
                  fontSize: 18,
                  fontWeight: FontWeight.w500,
                  color: Colors.white,
                ),
              ),
              const SizedBox(height: 16),
              ...List.generate(appProvider.members.length, (index) {
                final balance = balances[index];
                return Card(
                  color: const Color(0xFF1a1a1a),
                  margin: const EdgeInsets.only(bottom: 8),
                  child: ListTile(
                    title: Text(
                      appProvider.members[index],
                      style: const TextStyle(color: Colors.white),
                    ),
                    trailing: Text(
                      '₹${balance.toStringAsFixed(2)}',
                      style: TextStyle(
                        color: balance >= 0 ? const Color(0xFF74c45a) : Colors.red,
                        fontWeight: FontWeight.bold,
                        fontSize: 16,
                      ),
                    ),
                  ),
                );
              }),

              const SizedBox(height: 24),

              // Settlements
              const Text(
                'Suggested Settlements',
                style: TextStyle(
                  fontSize: 18,
                  fontWeight: FontWeight.w500,
                  color: Colors.white,
                ),
              ),
              const SizedBox(height: 16),
              if (settlements.isEmpty)
                const Card(
                  color: Color(0xFF1a1a1a),
                  child: Padding(
                    padding: EdgeInsets.all(16.0),
                    child: Text(
                      'All balances are settled!',
                      style: TextStyle(color: Colors.white),
                      textAlign: TextAlign.center,
                    ),
                  ),
                )
              else
                ...settlements.map((settlement) {
                  final fromMember = appProvider.members[settlement['from']];
                  final toMember = appProvider.members[settlement['to']];
                  final amount = settlement['amount'];

                  return Card(
                    color: const Color(0xFF1a1a1a),
                    margin: const EdgeInsets.only(bottom: 8),
                    child: ListTile(
                      title: Text(
                        '$fromMember → $toMember',
                        style: const TextStyle(color: Colors.white),
                      ),
                      trailing: Text(
                        '₹${amount.toStringAsFixed(2)}',
                        style: const TextStyle(
                          color: Color(0xFF74c45a),
                          fontWeight: FontWeight.bold,
                          fontSize: 16,
                        ),
                      ),
                    ),
                  );
                }),
            ],
          ),
        );
      },
    );
  }

  double _calculateTotalExpenses(AppProvider appProvider) {
    return appProvider.expenses.fold(0.0, (sum, expense) {
      final amount = double.tryParse(expense['amount'].toString()) ?? 0.0;
      return sum + amount;
    });
  }

  List<Map<String, dynamic>> _calculateSettlements(List<double> balances) {
    final settlements = <Map<String, dynamic>>[];
    final creditors = <int>[];
    final debtors = <int>[];

    // Separate creditors and debtors
    for (int i = 0; i < balances.length; i++) {
      if (balances[i] > 0.01) {
        creditors.add(i);
      } else if (balances[i] < -0.01) {
        debtors.add(i);
      }
    }

    // Calculate settlements
    int creditorIndex = 0;
    int debtorIndex = 0;

    while (creditorIndex < creditors.length && debtorIndex < debtors.length) {
      final creditor = creditors[creditorIndex];
      final debtor = debtors[debtorIndex];

      final creditAmount = balances[creditor];
      final debtAmount = -balances[debtor]; // Make positive

      final settlementAmount = creditAmount < debtAmount ? creditAmount : debtAmount;

      if (settlementAmount > 0.01) {
        settlements.add({
          'from': debtor,
          'to': creditor,
          'amount': settlementAmount,
        });
      }

      // Update balances
      balances[creditor] -= settlementAmount;
      balances[debtor] += settlementAmount;

      // Move to next if balance is settled
      if (balances[creditor] <= 0.01) creditorIndex++;
      if (balances[debtor] >= -0.01) debtorIndex++;
    }

    return settlements;
  }
}
