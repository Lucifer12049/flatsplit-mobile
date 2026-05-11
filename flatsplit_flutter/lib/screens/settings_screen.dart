import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../providers/app_provider.dart';

class SettingsScreen extends StatefulWidget {
  const SettingsScreen({Key? key}) : super(key: key);

  @override
  State<SettingsScreen> createState() => _SettingsScreenState();
}

class _SettingsScreenState extends State<SettingsScreen> {
  final _pinFormKey = GlobalKey<FormState>();
  final _newPinController = TextEditingController();
  final _confirmPinController = TextEditingController();

  @override
  Widget build(BuildContext context) {
    return Consumer<AppProvider>(
      builder: (context, appProvider, _) {
        final userName = appProvider.currentUser! >= 0
            ? appProvider.members[appProvider.currentUser!]
            : 'Guest';

        return Scaffold(
          appBar: AppBar(
            title: const Text('Settings'),
          ),
          body: ListView(
            padding: const EdgeInsets.all(16.0),
            children: [
              // Account Info
              Card(
                color: const Color(0xFF1a1a1a),
                child: Padding(
                  padding: const EdgeInsets.all(16.0),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text(
                        'Account',
                        style: TextStyle(
                          fontSize: 18,
                          fontWeight: FontWeight.w500,
                          color: Colors.white,
                        ),
                      ),
                      const SizedBox(height: 8),
                      Text(
                        'Logged in as: $userName',
                        style: const TextStyle(color: Colors.grey),
                      ),
                      if (appProvider.isAdmin)
                        const Text(
                          'Admin Account',
                          style: TextStyle(
                            color: Color(0xFF74c45a),
                            fontWeight: FontWeight.w500,
                          ),
                        ),
                    ],
                  ),
                ),
              ),

              const SizedBox(height: 24),

              // Change PIN (only for roommates)
              if (appProvider.currentUser! >= 0) ...[
                Card(
                  color: const Color(0xFF1a1a1a),
                  child: Padding(
                    padding: const EdgeInsets.all(16.0),
                    child: Form(
                      key: _pinFormKey,
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Text(
                            'Change PIN',
                            style: TextStyle(
                              fontSize: 18,
                              fontWeight: FontWeight.w500,
                              color: Colors.white,
                            ),
                          ),
                          const SizedBox(height: 16),

                          // New PIN
                          TextFormField(
                            controller: _newPinController,
                            decoration: const InputDecoration(
                              labelText: 'New 4-digit PIN',
                              hintText: '0000',
                            ),
                            keyboardType: TextInputType.number,
                            maxLength: 4,
                            obscureText: true,
                            validator: (value) {
                              if (value == null || value.isEmpty) {
                                return 'Please enter new PIN';
                              }
                              if (value.length != 4) {
                                return 'PIN must be 4 digits';
                              }
                              if (!RegExp(r'^\d{4}$').hasMatch(value)) {
                                return 'PIN must contain only numbers';
                              }
                              return null;
                            },
                          ),

                          const SizedBox(height: 16),

                          // Confirm PIN
                          TextFormField(
                            controller: _confirmPinController,
                            decoration: const InputDecoration(
                              labelText: 'Confirm PIN',
                              hintText: '0000',
                            ),
                            keyboardType: TextInputType.number,
                            maxLength: 4,
                            obscureText: true,
                            validator: (value) {
                              if (value == null || value.isEmpty) {
                                return 'Please confirm PIN';
                              }
                              if (value != _newPinController.text) {
                                return 'PINs do not match';
                              }
                              return null;
                            },
                          ),

                          const SizedBox(height: 16),

                          // Save Button
                          ElevatedButton(
                            onPressed: () => _changePin(appProvider),
                            style: ElevatedButton.styleFrom(
                              backgroundColor: const Color(0xFF74c45a),
                              foregroundColor: Colors.white,
                              minimumSize: const Size(double.infinity, 40),
                            ),
                            child: const Text('Save PIN'),
                          ),
                        ],
                      ),
                    ),
                  ),
                ),

                const SizedBox(height: 24),
              ],

              // Logout Button
              ElevatedButton(
                onPressed: () => _logout(context, appProvider),
                style: ElevatedButton.styleFrom(
                  backgroundColor: Colors.red,
                  foregroundColor: Colors.white,
                  minimumSize: const Size(double.infinity, 50),
                ),
                child: const Text('Logout'),
              ),

              const SizedBox(height: 32),

              // App Info
              const Card(
                color: Color(0xFF1a1a1a),
                child: Padding(
                  padding: EdgeInsets.all(16.0),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'About FlatSplit',
                        style: TextStyle(
                          fontSize: 18,
                          fontWeight: FontWeight.w500,
                          color: Colors.white,
                        ),
                      ),
                      SizedBox(height: 8),
                      Text(
                        'Version 1.0.0',
                        style: TextStyle(color: Colors.grey),
                      ),
                      SizedBox(height: 4),
                      Text(
                        'Roommate expense tracker with Firebase backend',
                        style: TextStyle(color: Colors.grey),
                      ),
                    ],
                  ),
                ),
              ),
            ],
          ),
        );
      },
    );
  }

  void _changePin(AppProvider appProvider) async {
    if (!_pinFormKey.currentState!.validate()) return;

    final newPin = _newPinController.text;

    try {
      await appProvider.changePin(newPin);
      _newPinController.clear();
      _confirmPinController.clear();
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('PIN changed successfully')),
      );
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Error changing PIN: $e')),
      );
    }
  }

  void _logout(BuildContext context, AppProvider appProvider) {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Logout'),
        content: const Text('Are you sure you want to logout?'),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Cancel'),
          ),
          TextButton(
            onPressed: () {
              appProvider.logout();
              Navigator.pop(context);
              Navigator.popUntil(context, (route) => route.isFirst);
            },
            child: const Text('Logout', style: TextStyle(color: Colors.red)),
          ),
        ],
      ),
    );
  }

  @override
  void dispose() {
    _newPinController.dispose();
    _confirmPinController.dispose();
    super.dispose();
  }
}
