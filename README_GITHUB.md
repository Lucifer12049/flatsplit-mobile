# FlatSplit 🏠💰

A mobile app for roommates to track shared expenses, split costs, and manage who owes whom.

## 📱 Download (Android)

**[Download APK v1.0.0](../../releases/download/v1.0.0/app-release.apk)**

Or get it from the [Releases page](../../releases)

## Features ✨

- **Expense Tracking**: Record shared expenses with detailed information
- **Smart Splitting**: Multiple split modes:
  - Equal split among all roommates
  - Custom amounts per person
  - Percentage-based split
- **Balance Calculation**: Real-time balance tracking and settlement suggestions
- **Member Management**: Add/remove roommates, set custom display names
- **Dues & Reminders**: Track outstanding dues and set payment reminders
- **Admin Controls**: Delete expenses, modify data (admin-only)
- **Dark Theme UI**: Easy on the eyes, modern design
- **Firebase Backend**: Real-time sync across all devices

## 🛠️ Installation

### Prerequisites
- Android 6.0+ (API 21+)

### Steps
1. **Download** the APK from [Releases](../../releases)
2. **Enable Unknown Sources** on your Android device:
   - Settings → Security → Enable "Unknown Sources"
3. **Install** by tapping the APK file
4. **Launch** FlatSplit from your app drawer

## 📖 How to Use

### First Time Setup
1. Create a 4-digit PIN
2. Set your name
3. Add roommates

### Managing Expenses
1. Tap **Add Expense**
2. Enter:
   - Expense name
   - Amount
   - Who paid (payer)
   - Split mode (equal, custom, or percentage)
   - Category (food, utilities, etc.)
3. Tap **Add Expense** to save

### Checking Balances
- **Home Screen**: Quick overview of who owes you/you owe
- **Summary**: Detailed balance breakdown
- **Settlement Suggestions**: See optimal payment plan

### Paying Dues
1. Go to **Dues** tab
2. Select a due
3. Tap **Mark as Paid**
4. Confirm payment

## 🔐 Security

- **Local PIN Protection**: 4-digit PIN for access
- **Admin Account**: Separate admin PIN for sensitive operations
- **No Personal Data**: Only stores expense and member data
- **Firebase Security**: Industry-standard encryption

## 📊 Data Storage

- **Real-time Sync**: All data synced via Firebase Realtime Database
- **Cloud Backup**: Changes reflected across all devices
- **Account Recovery**: Data persists across app reinstalls

## 🏗️ Tech Stack

- **Framework**: Flutter (Dart)
- **Backend**: Firebase Realtime Database
- **Storage**: Firebase Cloud Storage (for receipts)
- **State Management**: Provider
- **UI**: Material Design 3

## 📂 Project Structure

```
flatsplit_flutter/
├── lib/
│   ├── main.dart              # App entry point
│   ├── firebase_options.dart  # Firebase config
│   ├── providers/
│   │   └── app_provider.dart  # State management
│   └── screens/
│       ├── login_screen.dart
│       ├── home_screen.dart
│       ├── add_expense_screen.dart
│       ├── history_screen.dart
│       ├── summary_screen.dart
│       ├── dues_screen.dart
│       └── settings_screen.dart
├── pubspec.yaml               # Dependencies
└── android/                   # Android configuration
```

## 🚀 Development

### Prerequisites
- Flutter 3.11+
- Dart 3.11+
- Android SDK 35+
- Java 8+

### Setup
```bash
git clone <repo-url>
cd flatsplit_flutter
flutter pub get
flutter run
```

### Build APK
```bash
flutter build apk --release
```

## 🤝 Contributing

Found a bug or want a feature? [Create an issue](../../issues) or submit a pull request!

## 📝 License

This project is open source and available for personal use.

## 🆘 Troubleshooting

### App won't install
- Ensure Unknown Sources is enabled in Settings
- Try clearing Google Play Services cache
- Restart your device

### Expenses not syncing
- Check internet connection
- Ensure Firebase credentials are valid
- Restart the app

### Forgot PIN
- Unfortunately, PIN cannot be recovered
- Contact the admin to reset your account

## 📞 Support

For issues or questions:
1. Check this README
2. Look through [Issues](../../issues)
3. Create a new issue with details

## 🎯 Roadmap

- [ ] iOS support
- [ ] Group creation and management
- [ ] Expense categories and analytics
- [ ] Receipt image storage
- [ ] Payment integration
- [ ] Monthly summary reports

---

**Made with ❤️ for stress-free roommate expense tracking**
