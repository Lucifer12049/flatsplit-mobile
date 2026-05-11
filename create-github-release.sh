#!/bin/bash
# Interactive GitHub Release Creator for FlatSplit

echo "=========================================="
echo "   FlatSplit GitHub Release Creator"
echo "=========================================="
echo ""

# Check for GitHub CLI
if ! command -v gh &> /dev/null; then
    echo "⚠️  GitHub CLI not found. Install with:"
    echo "   brew install gh"
    exit 1
fi

# Check authentication
if ! gh auth status &> /dev/null; then
    echo "🔐 Please authenticate with GitHub:"
    gh auth login
fi

echo ""
read -p "Enter your GitHub username: " USERNAME
read -p "Enter repository name (default: flatsplit): " REPO
REPO=${REPO:-flatsplit}

echo ""
echo "Creating release..."

# Create GitHub repo
gh repo create "$REPO" --public --source=. --remote=origin --push 2>/dev/null || {
    echo "ℹ️  Repository already exists, pushing code..."
    git push -u origin main
}

echo ""
echo "📦 Creating release..."

# Create release with APK
gh release create v1.0.0 \
    flatsplit_flutter/build/app/outputs/flutter-apk/app-release.apk \
    --title "FlatSplit v1.0.0 - First Release" \
    --notes "🎉 FlatSplit Mobile App

## Features
✅ Expense tracking and splitting
✅ Real-time balance calculations  
✅ Firebase backend
✅ Dark theme UI

## Installation
1. Download app-release.apk
2. Enable Unknown Sources in Android Settings
3. Tap to install

## Usage
- Create a PIN to get started
- Add roommates
- Split expenses equally, custom, or by percentage
- Track balances and settle debts" \
    --draft=false

echo ""
echo "✅ Release created successfully!"
echo ""
echo "📱 Share this link with your roommates:"
echo "https://github.com/$USERNAME/$REPO/releases/tag/v1.0.0"
