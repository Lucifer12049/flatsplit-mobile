import 'package:flutter/material.dart';
import 'package:firebase_core/firebase_core.dart';
import 'firebase_options.dart';
import 'screens/login_screen.dart';
import 'screens/home_screen.dart';
import 'screens/add_expense_screen.dart';
import 'screens/history_screen.dart';
import 'screens/summary_screen.dart';
import 'screens/dues_screen.dart';
import 'screens/settings_screen.dart';
import 'providers/app_provider.dart';
import 'package:provider/provider.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Firebase.initializeApp(
    options: DefaultFirebaseOptions.currentPlatform,
  );
  runApp(const MyApp());
}

class MyApp extends StatelessWidget {
  const MyApp({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return MultiProvider(
      providers: [
        ChangeNotifierProvider(create: (_) => AppProvider()),
      ],
      child: MaterialApp(
        title: 'FlatSplit',
        theme: ThemeData(
          useMaterial3: true,
          brightness: Brightness.dark,
          primaryColor: const Color(0xFF74c45a),
          scaffoldBackgroundColor: const Color(0xFF111111),
          appBarTheme: const AppBarTheme(
            backgroundColor: Color(0xFF1a1a1a),
            foregroundColor: Color(0xFFe0f2c8),
          ),
          inputDecorationTheme: InputDecorationTheme(
            filled: true,
            fillColor: const Color(0xFF1e1e1e),
            border: OutlineInputBorder(
              borderRadius: BorderRadius.circular(14),
              borderSide: const BorderSide(color: Color(0xFF252525)),
            ),
            enabledBorder: OutlineInputBorder(
              borderRadius: BorderRadius.circular(14),
              borderSide: const BorderSide(color: Color(0xFF252525)),
            ),
          ),
        ),
        home: Consumer<AppProvider>(
          builder: (context, appProvider, _) {
            return appProvider.currentUser == null ? const LoginScreen() : const HomeScreen();
          },
        ),
        routes: {
          '/add-expense': (context) => const AddExpenseScreen(),
          '/history': (context) => const HistoryScreen(),
          '/dues': (context) => const DuesScreen(),
          '/summary': (context) => const SummaryScreen(),
          '/settings': (context) => const SettingsScreen(),
        },
      ),
    );
  }
}