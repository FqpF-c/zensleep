# Firestore Setup Guide

## ⚠️ Error: 400 Bad Request from Firestore

If you're seeing this error in the console:
```
GET https://firestore.googleapis.com/google.firestore.v1.Firestore/Listen/channel?... 400 (Bad Request)
```

This means **Firestore database hasn't been created yet** in your Firebase project.

---

## 🔧 Quick Fix (5 minutes)

### Step 1: Go to Firebase Console
1. Open [Firebase Console](https://console.firebase.google.com/)
2. Select your project: **zensleep-78016**

### Step 2: Create Firestore Database
1. In the left sidebar, click **"Build"** → **"Firestore Database"**
2. Click the **"Create database"** button
3. Choose **"Start in test mode"** (recommended for development)
4. Select a location:
   - Choose the region closest to you
   - Recommended: `asia-south1` (Mumbai) for India
   - Or: `us-central1` for US
5. Click **"Enable"**

Wait 1-2 minutes for the database to be provisioned.

### Step 3: Configure Security Rules

After the database is created:

1. Go to the **"Rules"** tab
2. Replace the default rules with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow users to read/write their own profile
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Allow authenticated users to read/write their own sleep logs
    match /sleep_logs/{logId} {
      allow read, write: if request.auth != null && request.resource.data.userId == request.auth.uid;
    }
    
    // Allow authenticated users to read/write their own recommendations
    match /recommendations/{recId} {
      allow read, write: if request.auth != null && request.resource.data.userId == request.auth.uid;
    }
  }
}
```

3. Click **"Publish"** to save

---

## ✅ Verify Setup

### Test in Firebase Console
1. Go to **"Firestore Database"** → **"Data"** tab
2. You should see an empty database (no collections yet)
3. Collections will be created automatically when users register

### Test in Your App
1. Refresh your React app (`Ctrl + R` or `Cmd + R`)
2. Try to register a new user
3. Check the browser console - the 400 errors should be gone
4. After registration, check Firestore Console - you should see a `users` collection

---

## 🔒 Production Security Rules

**Important**: Before deploying to production, update your rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users collection
    match /users/{userId} {
      allow read: if request.auth != null && request.auth.uid == userId;
      allow create: if request.auth != null && request.auth.uid == userId;
      allow update: if request.auth != null && request.auth.uid == userId;
      allow delete: if false; // Prevent user deletion via client
    }
    
    // Sleep logs
    match /sleep_logs/{logId} {
      allow read: if request.auth != null && 
                     resource.data.userId == request.auth.uid;
      allow create: if request.auth != null && 
                       request.resource.data.userId == request.auth.uid;
      allow update: if request.auth != null && 
                       resource.data.userId == request.auth.uid;
      allow delete: if request.auth != null && 
                       resource.data.userId == request.auth.uid;
    }
    
    // Recommendations
    match /recommendations/{recId} {
      allow read: if request.auth != null && 
                     resource.data.userId == request.auth.uid;
      allow create: if request.auth != null && 
                       request.resource.data.userId == request.auth.uid;
      allow update: if request.auth != null && 
                       resource.data.userId == request.auth.uid;
      allow delete: if request.auth != null && 
                       resource.data.userId == request.auth.uid;
    }
    
    // Deny all other access
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

---

## 📊 Expected Firestore Structure

After users start using the app, your Firestore will have this structure:

```
📁 users
  └── {userId}
      ├── email: string
      ├── createdAt: timestamp
      ├── onboardingComplete: boolean
      └── onboarding: {
          ├── bedtime: string
          ├── sleepDuration: number
          ├── hasFixedSchedule: boolean
          ├── energyDrinks: array
          ├── profession: string
          └── medicalConditions: string
      }

📁 sleep_logs (future)
  └── {logId}
      ├── userId: string
      ├── date: timestamp
      ├── duration: number
      └── quality: string

📁 recommendations (future)
  └── {recId}
      ├── userId: string
      ├── createdAt: timestamp
      └── content: string
```

---

## 🐛 Troubleshooting

### Error persists after creating database
1. **Hard refresh** your browser: `Ctrl + Shift + R` (Windows) or `Cmd + Shift + R` (Mac)
2. **Clear browser cache** and reload
3. Check Firebase Console → Firestore → Make sure database shows "Active"

### "Permission denied" errors
- Verify your security rules are published
- Make sure you're signed in (check `currentUser` in console)
- Verify the user's UID matches the document path

### Database not showing in Firebase Console
- Wait 2-3 minutes after clicking "Enable"
- Refresh the Firebase Console page
- Check your internet connection

### Still seeing 400 errors
1. Verify your Firebase config in `src/firebase/firebaseConfig.js`
2. Make sure `projectId` matches: `zensleep-78016`
3. Check browser console for other error messages

---

## 💡 App Behavior Without Firestore

I've updated the `AuthContext` to handle missing Firestore gracefully:

- ✅ **Authentication still works** (Firebase Auth is separate)
- ✅ **Users can sign in/sign up**
- ⚠️ **User profiles won't be saved**
- ⚠️ **Onboarding data won't persist**
- ⚠️ **Dashboard will show placeholder data**

**Console warnings you'll see:**
```
Firestore not configured. Please create Firestore database in Firebase Console.
```

This is just a warning - the app won't crash, but features requiring data storage won't work.

---

## 📝 Next Steps After Setup

Once Firestore is configured:

1. ✅ Test user registration
2. ✅ Complete onboarding flow
3. ✅ Verify data appears in Firestore Console
4. 🔄 Integrate sleep logging feature
5. 🔄 Connect AI recommendations
6. 🔄 Build analytics dashboard

---

## 🆘 Need Help?

### Firebase Documentation
- [Firestore Quickstart](https://firebase.google.com/docs/firestore/quickstart)
- [Security Rules](https://firebase.google.com/docs/firestore/security/get-started)

### Common Issues
- [Firestore Pricing](https://firebase.google.com/pricing) - Free tier is generous
- [Quota Limits](https://firebase.google.com/docs/firestore/quotas) - Check if you hit limits

### Check Your Setup
```javascript
// In browser console, run:
console.log('Firebase Config:', {
  projectId: 'zensleep-78016',
  authDomain: 'zensleep-78016.firebaseapp.com'
});
```

---

## ✨ Summary

**Problem**: Firestore database doesn't exist  
**Solution**: Create it in Firebase Console (5 minutes)  
**Result**: App will work fully with data persistence

Your Firebase Authentication is already working perfectly - you just need to add the database component! 🚀
