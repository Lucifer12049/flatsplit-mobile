# How to Upload FlatSplit APK to GitHub

## Option 1: Using GitHub CLI (Automated)

### Step 1: Authenticate with GitHub
```bash
gh auth login
# Select:
# - GitHub.com
# - HTTPS
# - Y (to authenticate via web)
# This will open your browser for authentication
```

### Step 2: Create GitHub Repository
```bash
cd '/Users/anandkumar/Downloads/flat application'

# Create a new public repository
gh repo create flatsplit --public --source=. --remote=origin --push

# Or create it on GitHub first, then:
git remote add origin https://github.com/YOUR_USERNAME/flatsplit.git
git branch -M main
git push -u origin main
```

### Step 3: Add APK to Releases
```bash
# Create a release with the APK
gh release create v1.0.0 \
  flatsplit_flutter/build/app/outputs/flutter-apk/app-release.apk \
  --title "FlatSplit v1.0.0" \
  --notes "Initial Android app release. Download and install on your Android device."
```

---

## Option 2: Manual Upload (Via GitHub Website)

### Step 1: Create Repository on GitHub
1. Go to https://github.com/new
2. Fill in:
   - **Repository name**: `flatsplit`
   - **Description**: FlatSplit - Roommate Expense Tracker
   - **Public** (so anyone can download the APK)
3. Click "Create repository"

### Step 2: Push Code to GitHub
```bash
cd '/Users/anandkumar/Downloads/flat application'
git add .
git commit -m "Initial FlatSplit Flutter mobile app"
git remote add origin https://github.com/YOUR_USERNAME/flatsplit.git
git branch -M main
git push -u origin main
```

### Step 3: Create Release on GitHub
1. Go to your repository on GitHub
2. Click **Releases** (or go to `/releases`)
3. Click **Create a new release**
4. Fill in:
   - **Tag version**: `v1.0.0`
   - **Release title**: `FlatSplit v1.0.0`
   - **Description**:
     ```
     🎉 Initial Android Release
     
     - Full expense tracking and splitting
     - Real-time balance calculations
     - Firebase backend integration
     - Dark theme UI
     
     ## Installation
     1. Download `app-release.apk`
     2. Enable Unknown Sources in Android Settings
     3. Install the APK
     ```
5. Click **Attach binaries** and upload:
   - `flatsplit_flutter/build/app/outputs/flutter-apk/app-release.apk`
6. Click **Publish release**

---

## Quick Copy-Paste Commands

```bash
cd '/Users/anandkumar/Downloads/flat application'

# Initialize git (if not already done)
git init
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"

# Add all files
git add .
git commit -m "Initial FlatSplit Flutter mobile app"

# Add GitHub remote (replace YOUR_USERNAME)
git remote add origin https://github.com/YOUR_USERNAME/flatsplit.git
git branch -M main
git push -u origin main

# Create release with CLI
gh release create v1.0.0 \
  flatsplit_flutter/build/app/outputs/flutter-apk/app-release.apk \
  --title "FlatSplit v1.0.0" \
  --notes "Initial Android app release"
```

---

## Sharing with Roommates

Once uploaded to GitHub Releases, share this link:
```
https://github.com/YOUR_USERNAME/flatsplit/releases/tag/v1.0.0
```

Roommates can:
1. Click "app-release.apk" to download
2. Transfer to phone or download directly on phone
3. Enable Unknown Sources in Settings
4. Tap to install

---

## Troubleshooting

**"gh auth login" not working:**
- Try: `gh auth login --web`
- Or use GitHub token: `gh auth login --with-token < token.txt`
- Get token from: https://github.com/settings/tokens

**Push rejected:**
- Make sure remote URL is correct: `git remote -v`
- Update if needed: `git remote set-url origin https://github.com/YOUR_USERNAME/flatsplit.git`

**APK not found:**
- Verify path: `ls -l '/Users/anandkumar/Downloads/flat application/flatsplit_flutter/build/app/outputs/flutter-apk/app-release.apk'`
