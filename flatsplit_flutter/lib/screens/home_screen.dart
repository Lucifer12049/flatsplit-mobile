import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../providers/app_provider.dart';

class HomeScreen extends StatelessWidget {
  const HomeScreen({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return Consumer<AppProvider>(
      builder: (context, appProvider, _) {
        final balance = appProvider.getBalance(appProvider.currentUser!);
        final userName = appProvider.currentUser! >= 0
            ? appProvider.members[appProvider.currentUser!]
            : 'Guest';

        return Scaffold(
          appBar: AppBar(
            title: const Text('FlatSplit'),
            actions: [
              IconButton(
                icon: const Icon(Icons.settings),
                onPressed: () => Navigator.pushNamed(context, '/settings'),
              ),
            ],
          ),
          body: Padding(
            padding: const EdgeInsets.all(16.0),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Balance Card
                Card(
                  color: const Color(0xFF1a1a1a),
                  child: Padding(
                    padding: const EdgeInsets.all(20.0),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'Welcome, $userName',
                          style: const TextStyle(
                            fontSize: 18,
                            color: Colors.white,
                          ),
                        ),
                        const SizedBox(height: 8),
                        Text(
                          'Your Balance',
                          style: const TextStyle(
                            fontSize: 14,
                            color: Colors.grey,
                          ),
                        ),
                        const SizedBox(height: 4),
                        Text(
                          '₹${balance.toStringAsFixed(2)}',
                          style: TextStyle(
                            fontSize: 28,
                            fontWeight: FontWeight.bold,
                            color: balance >= 0 ? const Color(0xFF74c45a) : Colors.red,
                          ),
                        ),
                      ],
                    ),
                  ),
                ),

                const SizedBox(height: 24),

                // Quick Actions
                const Text(
                  'Quick Actions',
                  style: TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.w500,
                    color: Colors.white,
                  ),
                ),
                const SizedBox(height: 16),
                Row(
                  children: [
                    Expanded(
                      child: _buildActionButton(
                        context,
                        'Add Expense',
                        Icons.add,
                        () => Navigator.pushNamed(context, '/add-expense'),
                      ),
                    ),
                    const SizedBox(width: 16),
                    Expanded(
                      child: _buildActionButton(
                        context,
                        'View History',
                        Icons.history,
                        () => Navigator.pushNamed(context, '/history'),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 16),
                Row(
                  children: [
                    Expanded(
                      child: _buildActionButton(
                        context,
                        'Dues',
                        Icons.account_balance_wallet,
                        () => Navigator.pushNamed(context, '/dues'),
                      ),
                    ),
                    const SizedBox(width: 16),
                    Expanded(
                      child: _buildActionButton(
                        context,
                        'Summary',
                        Icons.analytics,
                        () => Navigator.pushNamed(context, '/summary'),
                      ),
                    ),
                  ],
                ),

                const SizedBox(height: 32),

                // Roommates List
                const Text(
                  'Roommates',
                  style: TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.w500,
                    color: Colors.white,
                  ),
                ),
                const SizedBox(height: 16),
                Expanded(
                  child: ListView.builder(
                    itemCount: appProvider.members.length,
                    itemBuilder: (context, index) {
                      final memberBalance = appProvider.getBalance(index);
                      return Card(
                        color: const Color(0xFF1a1a1a),
                        margin: const EdgeInsets.only(bottom: 8),
                        child: ListTile(
                          title: Text(
                            appProvider.members[index],
                            style: const TextStyle(color: Colors.white),
                          ),
                          subtitle: Text(
                            'Balance: ₹${memberBalance.toStringAsFixed(2)}',
                            style: TextStyle(
                              color: memberBalance >= 0 ? const Color(0xFF74c45a) : Colors.red,
                            ),
                          ),
                          trailing: appProvider.currentUser == index
                              ? const Icon(Icons.person, color: Color(0xFF74c45a))
                              : null,
                        ),
                      );
                    },
                  ),
                ),
              ],
            ),
          ),
        );
      },
    );
  }

  Widget _buildActionButton(BuildContext context, String title, IconData icon, VoidCallback onPressed) {
    return ElevatedButton(
      onPressed: onPressed,
      style: ElevatedButton.styleFrom(
        backgroundColor: const Color(0xFF2a2a2a),
        foregroundColor: Colors.white,
        padding: const EdgeInsets.symmetric(vertical: 20),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(12),
        ),
      ),
      child: Column(
        children: [
          Icon(icon, size: 24),
          const SizedBox(height: 8),
          Text(title, textAlign: TextAlign.center),
        ],
      ),
    );
  }
}
