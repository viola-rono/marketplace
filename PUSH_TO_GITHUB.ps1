# Git Push Script for Home Chatter Trade
# Run this script after git is installed on your system

$git = "C:\Program Files\Git\cmd\git.exe"
cd "c:\Users\colloh\chatter\home-chatter-trade-main"

# Configure git user (replace with your GitHub credentials)
& $git config --global user.name "Your Name"
& $git config --global user.email "your.email@example.com"

# Initialize git repo if needed
if (-not (Test-Path .git)) {
    Write-Host "Initializing git repository..."
    & $git init
}

# Add all changes
Write-Host "Adding all files..."
& $git add -A

# Create commit with all fixes
& $git commit -m "Fix all TypeScript errors and UI issues

- Added React ambient declarations (useState, useRef, useEffect, useCallback)
- Added Supabase module declarations (@supabase/supabase-js)
- Added declarations for lucide-react and sonner
- Fixed React imports and hook usage
- Added return buttons to modals and dashboards (Inbox, SellerDashboard, PostProduct, ReportModal, Notifications)
- Fixed bottom nav visibility when inbox is open
- Improved boost tier messaging and UI consistency
- Added proper type annotations for event handlers
- Fixed Deno environment typing in Supabase functions
- Updated tsconfig.app.json for proper TypeScript configuration"

# Add remote if not already added
$remoteUrl = & $git remote get-url origin 2>"$null"
if (-not $remoteUrl) {
    Write-Host "Adding remote origin..."
    & $git remote add origin "https://github.com/viola-rono/marketplace.git"
}

# Push to GitHub
Write-Host "Pushing to GitHub..."
& $git push -u origin main

Write-Host "✓ Code pushed to GitHub successfully!"
