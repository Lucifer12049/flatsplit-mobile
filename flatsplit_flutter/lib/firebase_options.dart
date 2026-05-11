import 'package:firebase_core/firebase_core.dart' show FirebaseOptions;
import 'package:flutter/foundation.dart'
    show defaultTargetPlatform, kIsWeb, TargetPlatform;

/// Default [FirebaseOptions] for use with your Firebase apps.
///
/// Example:
/// ```dart
/// import 'firebase_options.dart';
/// // ...
/// await Firebase.initializeApp(
///   options: DefaultFirebaseOptions.currentPlatform,
/// );
/// ```
class DefaultFirebaseOptions {
  static FirebaseOptions get currentPlatform {
    if (kIsWeb) {
      return web;
    }
    switch (defaultTargetPlatform) {
      case TargetPlatform.android:
        return android;
      case TargetPlatform.iOS:
        return ios;
      case TargetPlatform.macOS:
        return macos;
      case TargetPlatform.windows:
        return windows;
      case TargetPlatform.linux:
        return linux;
      default:
        throw UnsupportedError(
          'DefaultFirebaseOptions are not supported for this platform.',
        );
    }
  }

  static const FirebaseOptions web = FirebaseOptions(
    apiKey: 'AIzaSyBuRU5IDAYW7vuB1YGepz6AFOx4sbdL_3M',
    appId: '1:67580521737:web:281f9c287b83ec398d37d8',
    messagingSenderId: '67580521737',
    projectId: 'flatsplit-2ed50',
    authDomain: 'flatsplit-2ed50.firebaseapp.com',
    databaseURL: 'https://flatsplit-2ed50-default-rtdb.firebaseio.com',
    storageBucket: 'flatsplit-2ed50.firebasestorage.app',
  );

  static const FirebaseOptions android = FirebaseOptions(
    apiKey: 'AIzaSyBuRU5IDAYW7vuB1YGepz6AFOx4sbdL_3M',
    appId: '1:67580521737:android:281f9c287b83ec398d37d8',
    messagingSenderId: '67580521737',
    projectId: 'flatsplit-2ed50',
    databaseURL: 'https://flatsplit-2ed50-default-rtdb.firebaseio.com',
    storageBucket: 'flatsplit-2ed50.firebasestorage.app',
  );

  static const FirebaseOptions ios = FirebaseOptions(
    apiKey: 'AIzaSyBuRU5IDAYW7vuB1YGepz6AFOx4sbdL_3M',
    appId: '1:67580521737:ios:281f9c287b83ec398d37d8',
    messagingSenderId: '67580521737',
    projectId: 'flatsplit-2ed50',
    databaseURL: 'https://flatsplit-2ed50-default-rtdb.firebaseio.com',
    storageBucket: 'flatsplit-2ed50.firebasestorage.app',
  );

  static const FirebaseOptions macos = FirebaseOptions(
    apiKey: 'AIzaSyBuRU5IDAYW7vuB1YGepz6AFOx4sbdL_3M',
    appId: '1:67580521737:macos:281f9c287b83ec398d37d8',
    messagingSenderId: '67580521737',
    projectId: 'flatsplit-2ed50',
    databaseURL: 'https://flatsplit-2ed50-default-rtdb.firebaseio.com',
    storageBucket: 'flatsplit-2ed50.firebasestorage.app',
  );

  static const FirebaseOptions windows = FirebaseOptions(
    apiKey: 'AIzaSyBuRU5IDAYW7vuB1YGepz6AFOx4sbdL_3M',
    appId: '1:67580521737:windows:281f9c287b83ec398d37d8',
    messagingSenderId: '67580521737',
    projectId: 'flatsplit-2ed50',
    databaseURL: 'https://flatsplit-2ed50-default-rtdb.firebaseio.com',
    storageBucket: 'flatsplit-2ed50.firebasestorage.app',
  );

  static const FirebaseOptions linux = FirebaseOptions(
    apiKey: 'AIzaSyBuRU5IDAYW7vuB1YGepz6AFOx4sbdL_3M',
    appId: '1:67580521737:linux:281f9c287b83ec398d37d8',
    messagingSenderId: '67580521737',
    projectId: 'flatsplit-2ed50',
    databaseURL: 'https://flatsplit-2ed50-default-rtdb.firebaseio.com',
    storageBucket: 'flatsplit-2ed50.firebasestorage.app',
  );
}
