# Testing Buttons - Quick Guide

## If buttons are not working, try these steps:

### 1. Open Browser Console (F12)
Check for any JavaScript errors in the console.

### 2. Test Button Detection
In the browser console, type:
```javascript
testButtons()
```
This will show you which buttons are found and which are missing.

### 3. Check Server Status
Make sure the server is running:
```bash
npm start
```

### 4. Manual Button Test
Try clicking buttons and check console for:
- "Button clicked via delegation: [button-id]"
- "Navigating to section: [section-name]"

### 5. Common Issues

**Navigation buttons not working:**
- Check if you see "Navigation setup complete" in console
- Try clicking directly on the text, not just the link area

**Generate Question button not working:**
- Check console for "Generate AI question button clicked"
- The button should work even without server (uses fallback)

**Filter buttons not working:**
- Check if problems are loaded (should see "Problems module initialized")
- Try clicking the filter buttons directly

### 6. Force Re-initialization
In browser console:
```javascript
// Re-run initialization
location.reload();
```

### 7. Check Event Listeners
In browser console:
```javascript
// Check if listeners are attached
getEventListeners(document.getElementById('generate-question'));
```

## Expected Console Output on Load:
```
SQL Mastery Platform - Initializing...
Navigation setup complete
Found navigation links: 3
Navigation link 0 listener attached for: quiz
Navigation link 1 listener attached for: problems
Navigation link 2 listener attached for: fun-facts
Quiz module initialized
Submit button listener attached
Generate button listener attached
Problems module initialized
Facts module initialized
Application initialized successfully!
```

If you don't see these messages, there's an initialization issue.

