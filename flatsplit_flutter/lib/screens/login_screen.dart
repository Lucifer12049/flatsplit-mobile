import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../providers/app_provider.dart';

class LoginScreen extends StatefulWidget {
  const LoginScreen({Key? key}) : super(key: key);

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  final TextEditingController _pinController = TextEditingController();
  int? _selectedUserIndex;

  @override
  Widget build(BuildContext context) {
    return Consumer<AppProvider>(
      builder: (context, appProvider, _) {
        if (appProvider.isLoading) {
          return const Scaffold(
            body: Center(child: CircularProgressIndicator()),
          );
        }

        return Scaffold(
          body: SafeArea(
            child: Padding(
              padding: const EdgeInsets.all(24.0),
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  const Text(
                    'FlatSplit',
                    style: TextStyle(
                      fontSize: 32,
                      fontWeight: FontWeight.bold,
                      color: Color(0xFF74c45a),
                    ),
                  ),
                  const SizedBox(height: 8),
                  const Text(
                    'Roommate Expense Tracker',
                    style: TextStyle(
                      fontSize: 16,
                      color: Colors.grey,
                    ),
                  ),
                  const SizedBox(height: 48),

                  // Roommate selection
                  const Text(
                    'Select Roommate',
                    style: TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.w500,
                      color: Colors.white,
                    ),
                  ),
                  const SizedBox(height: 16),
                  Wrap(
                    spacing: 12,
                    runSpacing: 12,
                    children: [
                      // Guest option
                      _buildUserButton(-1, 'Guest', appProvider),
                      // Roommate options
                      ...List.generate(appProvider.members.length, (index) {
                        return _buildUserButton(index, appProvider.members[index], appProvider);
                      }),
                    ],
                  ),

                  const SizedBox(height: 32),

                  // PIN input (only for roommates)
                  if (_selectedUserIndex != null && _selectedUserIndex! >= 0) ...[
                    TextField(
                      controller: _pinController,
                      decoration: const InputDecoration(
                        labelText: 'Enter 4-digit PIN',
                        hintText: '0000',
                      ),
                      keyboardType: TextInputType.number,
                      maxLength: 4,
                      obscureText: true,
                    ),
                    const SizedBox(height: 24),
                    ElevatedButton(
                      onPressed: () => _login(appProvider),
                      style: ElevatedButton.styleFrom(
                        backgroundColor: const Color(0xFF74c45a),
                        foregroundColor: Colors.white,
                        minimumSize: const Size(double.infinity, 50),
                      ),
                      child: const Text('Login'),
                    ),
                  ],

                  // Guest login button
                  if (_selectedUserIndex == -1) ...[
                    const SizedBox(height: 24),
                    ElevatedButton(
                      onPressed: () => appProvider.login(-1),
                      style: ElevatedButton.styleFrom(
                        backgroundColor: const Color(0xFF74c45a),
                        foregroundColor: Colors.white,
                        minimumSize: const Size(double.infinity, 50),
                      ),
                      child: const Text('Continue as Guest'),
                    ),
                  ],
                ],
              ),
            ),
          ),
        );
      },
    );
  }

  Widget _buildUserButton(int index, String name, AppProvider appProvider) {
    final isSelected = _selectedUserIndex == index;
    return ElevatedButton(
      onPressed: () {
        setState(() {
          _selectedUserIndex = index;
          _pinController.clear();
        });
      },
      style: ElevatedButton.styleFrom(
        backgroundColor: isSelected ? const Color(0xFF74c45a) : const Color(0xFF2a2a2a),
        foregroundColor: isSelected ? Colors.white : Colors.grey,
        padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
      ),
      child: Text(name),
    );
  }

  void _login(AppProvider appProvider) {
    if (_pinController.text.length != 4) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('PIN must be 4 digits')),
      );
      return;
    }

    final storedPin = appProvider.memberPins[_selectedUserIndex.toString()];
    if (storedPin == null || storedPin != _pinController.text) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Invalid PIN')),
      );
      return;
    }

    appProvider.login(_selectedUserIndex!);
  }

  @override
  void dispose() {
    _pinController.dispose();
    super.dispose();
  }
}
