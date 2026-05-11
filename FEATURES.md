# 📖 FlatSplit — Complete Feature Guide

This file explains every feature in detail so any flatmate can understand how to use the app.

---

## 🔐 Login System

When you open the app, a **PIN screen** appears.

**Step 1:** Tap your name from the grid
**Step 2:** Enter your 4-digit PIN
**Step 3:** You're in!

| Who you are | What you can do |
|---|---|
| 👑 Ayush (Admin) | Add, edit, delete expenses. Manage dues and reminders. Export reports. |
| 👤 Other members | View expenses, history, analytics, summary. Change own PIN. |
| 🚫 Guest (Skip) | View only. Cannot change anything. |

---

## 💸 Adding an Expense (Admin Only)

Go to the **Add tab** and fill in:

### 1. Description
What was the money spent on? e.g. "Vegetables", "June Rent", "Internet Bill"

### 2. Category
Choose from: 🏠 Rent · 🛒 Grocery · 💡 Electric · 💧 Water · 🌐 Internet · 🍕 Food · 🧹 Clean · 📦 Other

### 3. Total Amount
The full bill amount in ₹

### 4. Who Paid?

**One Person Paid:**
- Select the name from dropdown

**Multiple People Paid:**
- Tap "👥 Multiple people"
- Tick each person who paid
- Enter how much each one paid
- The counter at the bottom must match the total bill ✅

### 5. Split Between

**Equal Split:** Bill divided equally among all 5
**Select People:** Choose specific people who share this expense
**% Custom:** Enter exact percentage for each person (must total 100%)

Example for electricity — Ayush uses AC so pays more:
- Ayush: 30%
- Anand: 17.5%
- KD: 17.5%
- Mayank: 17.5%
- Yuvraj: 17.5%

### 6. Comment (Optional)
Add a note like "bought extra vegetables for Sunday lunch"

### 7. Receipt Photo (Optional)
Tap the photo area → select image from gallery → photo saves with expense. Anyone can tap it to view full size.

### 8. Date
Defaults to today. Change if needed.

---

## 📋 History Tab

- See all expenses newest first
- **Filter by person:** Tap a name to see only expenses involving that person
- **Tap any expense** to expand and see full details:
  - Who paid and how much
  - Who it was split between
  - Comment (if any)
  - Receipt photo (if any)
  - Edit / Delete buttons (admin only)

---

## 📊 Analytics Tab

### By Category
- Bar chart showing spending per category
- Breakdown with percentage of total

### By Person
- Who paid the most overall
- Percentage contribution of each member

### Monthly Trend
- Last 6 months of spending
- See if spending is going up or down

### Your Personal Summary
- How much YOU have paid
- What YOUR total share/liability is

---

## 💰 Dues & Reminders Tab

### Dues Section
Track money that someone owes outside of regular expenses.

**Adding a due (admin only):**
- Description (e.g. "June Rent")
- Amount (₹)
- Who owes it
- Due date

**Managing dues:**
- **✅ Mark Paid** — clears the due, sends notification
- **🔔 Remind** — sends a reminder notification to all
- **🗑 Delete** — removes the due

Overdue dues show in **red** automatically.

### Reminders Section
Set reminders for recurring things like rent day, bill payment, etc.

**Setting a reminder (admin only):**
- Title (e.g. "Pay Electricity Bill")
- Date and time
- Repeat: One time / Every week / Every month

The app checks every 60 seconds and fires the notification at the set time.

---

## 📈 Summary Tab

### Period Toggle
Switch between **All Time**, **This Week**, **This Month**

### Stats Cards
- Total amount spent
- Per person average
- Number of expenses

### Member Chart
Bar chart showing how much each person paid

### Balance Sheet
- Green = this person has paid MORE than their share (others owe them)
- Red = this person has paid LESS than their share (they owe others)

### Who Owes Whom
Clean list of exact payments needed to settle all debts.
Example: "KD → Ayush ₹850"

### Export
- **📊 Excel** → Downloads a `.xlsx` file with all expenses
- **📄 PDF** → Opens print dialog with formatted report

---

## 🌙 Dark / Light Mode

Tap the 🌙 / ☀️ button at the top right. App remembers your choice.

---

## 🔑 Changing Your PIN

1. Log in with your name and current PIN
2. Tap your **name** at the top right
3. Tap **"🔑 Change My PIN"**
4. Enter current PIN → New PIN → Confirm new PIN
5. Done! Syncs across all devices instantly.

---

## 🔔 Notifications

The app sends notifications for:
- New expense added (with amount and who paid)
- Due added or marked paid
- Reminder fires at set time
- Weekly summary (every Monday)
- Monthly summary (every 1st of month)

**To enable:** When the app asks for notification permission, tap **Allow**.

---

## 🔄 Real-Time Sync

All data syncs via Firebase:
- Members, expenses, dues, reminders, PINs
- Any change on one device appears on all other devices in 1-2 seconds
- Works offline too — syncs when internet returns
- The sync dot at the top right shows status:
  - 🟡 Syncing
  - 🟢 Synced
  - 🔴 Offline

---

## 📱 Tips for Phone Users

- Add to home screen for app-like experience
- Tap any expense to expand details
- Swipe the filter row to see all member filters
- Tap receipt photo to view full size
- Rotate phone for wider view on tablets
