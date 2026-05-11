#!/bin/bash
# FlatSplit GitHub Upload Script
# Run this script to upload your FlatSplit app to GitHub

set -e

REPO_NAME="flatsplit"
GITHUB_USERNAME=""

echo "🚀 FlatSplit GitHub Upload"
echo "=========================="
echo ""

# Ask for GitHub username
read -p "Enter your GitHub username: " GITHUB_USERNAME

if [ -z "$GITHUB_USERNAME" ]; then
    echo "❌ GitHub username is required"
    exit 1
fi

# Change to project directory
cd "$(dirname "$0")"

echo ""
echo "📦 Step 1: Setting up repository..."

# Add GitHub remote
REPO_URL="https://github.com/$GITHUB_USERNAME/$REPO_NAME.git"
git remote remove origin 2>/dev/null || true
git remote add origin "$REPO_URL"

echo "✅ Remote added: $REPO_URL"

echo ""
echo "📤 Step 2: Pushing code to GitHub..."

# Push to GitHub
git branch -M main
git push -u origin main

echo "✅ Code pushed successfully!"

echo ""
echo "🎉 Next Steps:"
echo "1. Go to: https://github.com/$GITHUB_USERNAME/$REPO_NAME/releases"
echo "2. Click 'Create a new release'"
echo "3. Tag: v1.0.0"
echo "4. Upload: flatsplit_flutter/build/app/outputs/flutter-apk/app-release.apk"
echo "5. Release and share with roommates!"
echo ""
echo "📱 Download link to share:"
echo "https://github.com/$GITHUB_USERNAME/$REPO_NAME/releases/tag/v1.0.0"
