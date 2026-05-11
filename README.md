# 🏠 FlatSplit — Smart Flat Expense Tracker

> A beautiful, real-time expense tracking app built for flatmates — with Firebase cloud sync, admin controls, analytics, dues tracking, reminders, receipt uploads, and more. No app store needed — just open in any browser!

---

## 🚀 Quick Start

**Download → Open in Chrome → Done!**

No installation. No sign up. No app store. Just one HTML file.

---

## ✨ Features

| Feature | Description |
|---|---|
| 🔒 PIN Login | Each flatmate has their own 4-digit PIN to log in |
| 👑 Admin Mode | Only Ayush (admin) can add, edit or delete expenses |
| 💸 Add Expense | Support for one payer or multiple payers |
| 🎯 Flexible Split | Equal split, select people, or custom percentage split |
| 📷 Receipt Upload | Attach photo of bill/receipt to any expense |
| 💬 Comments | Add notes to explain each expense |
| 📋 History | Full expense history with filter by person |
| 📊 Analytics | Category charts, who spends most, monthly trend |
| 💰 Dues Tracker | Track who owes what, mark paid, send reminders |
| ⏰ Reminders | One-time, weekly or monthly reminders for rent/bills |
| 📈 Summary | Weekly, monthly, all-time breakdown with who owes whom |
| 📤 Export | Download as Excel or print as PDF |
| 🌙 Dark/Light Mode | Toggle between dark and light theme |
| 🔄 Real-Time Sync | Firebase sync — changes on phone show on laptop instantly |
| 🔔 Notifications | Browser notifications for new expenses and reminders |
| 🔑 Change PIN | Every member can change their own PIN inside the app |

---

## 📁 Files in This Project

```
FlatSplit/
│
├── FlatSplit.html     ← THE APP — open this in Chrome to use it
├── README.md          ← Project description (this file)
├── SETUP.md           ← Firebase setup & technical details
├── FEATURES.md        ← Detailed guide for every feature
└── .gitignore         ← Tells Git to ignore system files
```

**You only need `FlatSplit.html` to use the app.** The other files are for documentation.

---

## 🔑 Default PINs

| # | Member | PIN | Role |
|---|---|---|---|
| 1 | Ayush | `1234` | 👑 Admin |
| 2 | Anand | `2222` | Member |
| 3 | KD | `3333` | Member |
| 4 | Mayank | `4444` | Member |
| 5 | Yuvraj | `5555` | Member |

> **To change your PIN:** Log in → tap your name (top right) → Change My PIN → enter old PIN → set new PIN ✅

---

## 📱 Install on Phone

**Android (Chrome):**
1. Send `FlatSplit.html` to yourself on WhatsApp
2. Download and open in Chrome
3. Tap the 3 dots ⋮ → **"Add to Home Screen"**
4. Opens like a real app! ✅

**iPhone (Safari):**
1. Open in Safari
2. Tap Share button → **"Add to Home Screen"**
3. Done! ✅

---

## 💻 Use on Laptop

1. Download `FlatSplit.html`
2. Double-click → opens in Chrome
3. Select your name → enter PIN → use the app

---

## 🔄 Sync Across Devices

The app uses **Firebase Realtime Database** for instant sync:
- Open same file on phone and laptop
- Add an expense on phone → appears on laptop in 1-2 seconds
- Works with internet. Falls back to local when offline.

---

## 🛠 Tech Stack

Built entirely with:
- **HTML + CSS + JavaScript** — no frameworks, no build tools
- **Firebase Realtime Database** — free real-time cloud sync
- **SheetJS** — Excel export
- **Web Notifications API** — browser notifications
- **CSS Variables** — dark/light theme switching

---

## 🔧 How to Customize

Open `FlatSplit.html` in VS Code or Notepad and find these lines near the top of the `<script>` section:

**Change member names:**
```js
let members = ['Ayush', 'Anand', 'KD', 'Mayank', 'Yuvraj'];
```

**Change default PINs:**
```js
const DEFAULT_PINS = {
  '0': '1234',  // ← Ayush's PIN
  '1': '2222',  // ← Anand's PIN
  '2': '3333',  // ← KD's PIN
  '3': '4444',  // ← Mayank's PIN
  '4': '5555'   // ← Yuvraj's PIN
};
```

**Change who is admin:**
```js
const ADMIN_IDX = 0; // 0 = Ayush (first member)
```

---

## 👨‍💻 About This Project

Built by **Ayush Upadhyay** for managing flat expenses with 4 friends.

**Built using:** Claude AI (Anthropic) + Firebase

**Why I built this:**
- Tired of WhatsApp arguments about who paid what
- Wanted something that works on both phone and laptop
- Needed receipt proof for shared expenses
- Wanted weekly/monthly summary without doing it manually

---

## 📄 License

Free to use and fork for personal use.
