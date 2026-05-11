# 🔥 Firebase Setup & Technical Guide

---

## What is Firebase and Why?

Firebase is a free Google service that acts as a **cloud database**.

Without Firebase: Data stays only on one device.
With Firebase: Any change on phone → instantly appears on laptop → and vice versa.

**It is 100% free** for small projects like this flat tracker.

---

## Your Firebase Project

| Field | Value |
|---|---|
| Project Name | flatsplit |
| Project ID | flatsplit-2ed50 |
| Database URL | https://flatsplit-2ed50-default-rtdb.firebaseio.com |
| Auth Domain | flatsplit-2ed50.firebaseapp.com |

The config is already built into `FlatSplit.html` — you do not need to do any setup.

---

## How to View Your Data in Firebase

1. Go to [console.firebase.google.com](https://console.firebase.google.com)
2. Sign in with the Google account used to create the project
3. Click **flatsplit** project
4. Click **Build → Realtime Database**
5. You can see all expenses, dues, reminders live here

---

## Data Structure

```
flatsplit-2ed50-default-rtdb/
│
├── members/              ← ["Ayush", "Anand", "KD", "Mayank", "Yuvraj"]
│
├── member_pins/          ← {"0":"1234", "1":"2222", ...}
│
├── expenses/
│   └── [timestamp-id]/
│       ├── id            ← unique number
│       ├── desc          ← "Vegetables"
│       ├── amount        ← 500
│       ├── payers        ← [{i:0, amt:500}]
│       ├── splitWith     ← [0,1,2,3,4]
│       ├── customPct     ← {0:30, 1:17.5, ...} (only for % split)
│       ├── cat           ← 0-7 (category index)
│       ├── date          ← "2025-06-01"
│       ├── comment       ← "for Sunday lunch"
│       └── photo         ← base64 image string
│
├── dues/
│   └── [timestamp-id]/
│       ├── desc, amount, memberIdx, dueDate, paid
│
└── reminders/
    └── [timestamp-id]/
        ├── title, date, time, repeat, fired
```

---

## Security Rules

Currently set to **Test Mode** — open for 30 days.

If sync stops working after 30 days:
1. Go to Firebase Console → Realtime Database → **Rules** tab
2. Set this and click **Publish**:

```json
{
  "rules": {
    ".read": true,
    ".write": true
  }
}
```

---

## Free Tier Limits (Firebase Spark — Free Forever Plan)

| Resource | Free Limit | Your Usage |
|---|---|---|
| Database storage | 1 GB | ~1 MB for 5 people |
| Downloads per month | 10 GB | ~10 MB for 5 people |
| Simultaneous connections | 100 | 5 people |

You will never hit these limits with 5 people. ✅

---

## How to Backup Data

1. Go to Firebase Console → Realtime Database
2. Click the three dots ⋮ on the root node
3. Click **Export JSON**
4. Save it as a backup file

---

## Libraries Used

| Library | Version | Purpose |
|---|---|---|
| Firebase JS SDK | 10.12.0 | Real-time database sync |
| SheetJS (xlsx) | 0.18.5 | Excel file export |
| DM Sans font | Google Fonts | UI typography |
| Fraunces font | Google Fonts | Headings |

All loaded from CDN — no npm, no build step needed.

---

## Browser Support

| Browser | Support |
|---|---|
| Chrome (Desktop + Android) | ✅ Full |
| Safari (iPhone + Mac) | ✅ Full |
| Firefox | ✅ Full |
| Edge | ✅ Full |
| Opera | ✅ Full |

---

## File Size

- `FlatSplit.html` — ~120 KB (includes all code, styles, and logic)
- Receipt photos stored as base64 in Firebase (each photo ~50-200 KB)

---

## Known Limitations

1. **Receipt photos** stored as base64 strings in Firebase — large photos may slow sync. Keep photos under 1 MB.
2. **Notifications** only fire when app is open in browser. True push notifications (background) require a server.
3. **Firebase Test Mode** expires after 30 days — needs rules to be re-published (see above).
4. **Export PDF** uses browser print dialog — layout depends on browser print settings.
