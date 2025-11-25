# Onboarding Flow Documentation

## 🎯 How It Works

### New User Registration Flow:
1. User signs up via `/register` or Google login
2. User document created in Firestore with `onboardingComplete: false`
3. User automatically redirected to `/onboarding`
4. After completing 4 questions, `onboardingComplete` set to `true`
5. User redirected to `/dashboard`

### The 4 Onboarding Questions:

#### 1. Sleep Schedule
- **Question**: "When do you usually sleep and for how long?"
- **Fields**:
  - Toggle: "I have a fixed sleep schedule"
  - If yes:
    - Time picker: "Usual Bedtime"
    - Dropdown: "Sleep Duration" (4-10 hours)

#### 2. Energy Drink Intake
- **Question**: "Do you drink coffee or any energy drinks?"
- **Options** (multi-select):
  - Coffee
  - Tea
  - Red Bull
  - Monster
  - None
  - Other (with custom text input)

#### 3. Profession
- **Question**: "What best describes your current profession?"
- **Dropdown Options**:
  - Student
  - Working Professional
  - Shift Worker
  - Retired
  - Other (with custom text input)

#### 4. Medical Conditions
- **Question**: "Any relevant medical conditions?"
- **Field**: Textarea (optional)
- **Placeholder**: "Share any medical conditions that might affect your sleep..."

---

## 🔍 Debug Console Messages

When testing, you should see these console messages:

### On Login/Register:
```
🔐 Auth state changed: user@example.com
🔍 Fetching user profile for: [uid]
✅ User profile loaded: {...}
📋 Onboarding complete? false
```

### On Onboarding Page:
```
🎯 OnboardingOnlyRoute check: { hasUser: true, hasProfile: true, onboardingComplete: false }
📝 Showing onboarding form
```

### After Completing Onboarding:
```
✅ Onboarding complete, redirecting to dashboard
```

### On Protected Routes (when not onboarded):
```
🛡️ OnboardingRoute check: { hasUser: true, hasProfile: true, onboardingComplete: false }
⚠️ Onboarding not complete, redirecting to onboarding
```

---

## 🧪 Testing Steps

### Test 1: New User Registration
1. Register a new account
2. Should automatically redirect to `/onboarding`
3. Complete all 4 questions
4. Click "Complete ✓"
5. Should redirect to `/dashboard`

### Test 2: Existing User Without Onboarding
1. Login with account that has `onboardingComplete: false`
2. Should redirect to `/onboarding`
3. Try navigating to `/dashboard` manually
4. Should redirect back to `/onboarding`

### Test 3: Existing User With Onboarding
1. Login with account that has `onboardingComplete: true`
2. Should go directly to `/dashboard`
3. Trying to access `/onboarding` should redirect to `/dashboard`

---

## 📊 Firestore Data Structure

### User Document (`users/{userId}`):
```json
{
  "email": "user@example.com",
  "createdAt": "2025-10-31T...",
  "onboardingComplete": false,
  "onboarding": {
    "bedtime": "22:00",
    "sleepDuration": "7",
    "hasFixedSchedule": true,
    "energyDrinks": ["Coffee", "Tea"],
    "customDrink": "",
    "profession": "Student",
    "customProfession": "",
    "medicalConditions": "None"
  }
}
```

---

## 🐛 Troubleshooting

### Issue: Onboarding doesn't show for new users
**Check**:
1. Open browser console (F12)
2. Look for: `📋 Onboarding complete? false`
3. If it says `true`, the user already completed onboarding
4. If no user profile logs appear, check Firestore rules

### Issue: Can't access dashboard after onboarding
**Check**:
1. Console should show: `✅ Onboarding complete, redirecting to dashboard`
2. Check Firestore: `users/{uid}` → `onboardingComplete` should be `true`
3. If still false, check the submit function in OnboardingForm.jsx

### Issue: Stuck in redirect loop
**Check**:
1. Console logs will show which route guard is triggering
2. Verify userProfile is being loaded correctly
3. Check that `onboardingComplete` field exists in Firestore

---

## 🔧 Files Involved

- **Route Guards**: `src/App.jsx`
  - `OnboardingOnlyRoute` - Only shows onboarding to incomplete users
  - `OnboardingRoute` - Protects routes, redirects incomplete users to onboarding
  - `AuthRoute` - Handles login/register page access

- **Onboarding Form**: `src/components/OnboardingForm.jsx`
  - Contains all 4 questions
  - Handles form submission
  - Updates Firestore with onboarding data

- **Auth Context**: `src/context/AuthContext.jsx`
  - Creates user documents with `onboardingComplete: false`
  - Fetches user profile on login
  - Provides `userProfile` to route guards

- **Onboarding Page**: `src/pages/Onboarding.jsx`
  - Simple wrapper for OnboardingForm component
