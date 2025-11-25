# ZenSleep Project Structure

## Overview
Complete React + Vite migration with Firebase integration, glassmorphic UI, and personalized onboarding.

## File Tree

```
ZenSleep/
├── src/
│   ├── components/
│   │   ├── Navbar.jsx                 # Floating navigation bar with glassmorphism
│   │   ├── ThemeToggle.jsx            # Bottom-right theme switcher
│   │   ├── AuthCard.jsx               # Reusable auth page wrapper
│   │   └── OnboardingForm.jsx         # 4-question onboarding flow
│   │
│   ├── pages/
│   │   ├── Login.jsx                  # Email/Password + Google Sign-In
│   │   ├── Register.jsx               # Account creation
│   │   ├── ForgotPassword.jsx         # Password reset
│   │   ├── Onboarding.jsx             # First-time user setup
│   │   ├── Dashboard.jsx              # Main analytics overview
│   │   ├── Map.jsx                    # Personalized journey visualization
│   │   ├── Logs.jsx                   # Sleep logging (placeholder)
│   │   ├── Recommendations.jsx        # AI insights (placeholder)
│   │   ├── RelaxMode.jsx              # Calming audio (placeholder)
│   │   └── Profile.jsx                # User settings
│   │
│   ├── context/
│   │   ├── AuthContext.jsx            # Firebase auth state management
│   │   └── ThemeContext.jsx           # Dark/light mode state
│   │
│   ├── firebase/
│   │   └── firebaseConfig.js          # Firebase initialization (config needed)
│   │
│   ├── styles/
│   │   └── global.css                 # Tailwind imports + custom utilities
│   │
│   ├── App.jsx                        # Route configuration + protected routes
│   └── main.jsx                       # React root + providers
│
├── Configuration Files
│   ├── package.json                   # Dependencies + scripts
│   ├── vite.config.js                 # Vite configuration
│   ├── tailwind.config.js             # Custom colors + glassmorphism theme
│   ├── postcss.config.js              # CSS processing
│   ├── index.html                     # Entry HTML
│   └── .gitignore                     # Git exclusions
│
├── Documentation
│   ├── README.md                      # Complete project overview
│   ├── SETUP_GUIDE.md                 # Step-by-step setup instructions
│   └── PROJECT_STRUCTURE.md           # This file
│
└── Scripts
    └── start.bat                      # Quick launch script (Windows)
```

## Key Features by File

### Authentication Flow
- **Login.jsx**: Email/password + Google OAuth
- **Register.jsx**: New account creation with auto Firestore user doc
- **ForgotPassword.jsx**: Firebase password reset email
- **AuthContext.jsx**: Centralized auth state + user profile management

### Onboarding System
- **OnboardingForm.jsx**: 4-question interactive flow
  - Sleep schedule (bedtime + duration)
  - Energy drinks (multi-select with custom option)
  - Profession (dropdown with custom input)
  - Medical conditions (optional textarea)
- Progress indicator with smooth transitions
- Auto-saves to Firestore under user profile

### Theme System
- **ThemeContext.jsx**: Global dark/light state
- **ThemeToggle.jsx**: Animated bottom-right corner toggle
- **tailwind.config.js**: Custom color palette
  - Dark: `#0f1419` bg, teal/blue accents
  - Light: `#f7fafc` bg, blue/purple accents

### UI Components
- **Navbar.jsx**: Floating semi-transparent nav
- **AuthCard.jsx**: Glassmorphic auth page wrapper
- All pages use backdrop-blur, rounded-3xl borders, shadow-2xl

### Routing & Guards
- **App.jsx**: 
  - `AuthRoute`: Redirects authenticated users to dashboard
  - `PrivateRoute`: Blocks unauthenticated users
  - `OnboardingRoute`: Enforces onboarding completion

## Data Flow

```
User Action
    ↓
AuthContext (Firebase Auth)
    ↓
Firestore (users collection)
    ↓
userProfile state update
    ↓
UI re-render
```

## Theme Colors

### Dark Mode
- Background: `#0f1419`
- Card: `#1a1f2e` with 60% opacity
- Border: `#2d3748`
- Accent: Teal (`#14b8a6`), Blue (`#3b82f6`)

### Light Mode
- Background: `#f7fafc`
- Card: `#ffffff` with 60% opacity
- Border: `#e2e8f0`
- Accent: Blue (`#3b82f6`), Purple (`#8b5cf6`)

## Integration Points

### Ready for Backend
- **Dashboard.jsx**: Sleep analytics display
- **Logs.jsx**: Sleep entry form
- **Recommendations.jsx**: AI response renderer
- **RelaxMode.jsx**: Audio player integration
- **Map.jsx**: Dynamic node generation logic

### Firebase Collections
```
users/{uid}
  ├── email
  ├── onboardingComplete
  └── onboarding { ... }
```

## Development Workflow

1. `npm install` - Install dependencies
2. Update `firebaseConfig.js` with your Firebase credentials
3. `npm run dev` or `start.bat` - Launch dev server
4. Register a user → Complete onboarding → Access dashboard

## Next Integration Steps

1. **Gemini AI**: Add API calls in `Recommendations.jsx`
2. **Sleep Tracking**: Create Firestore `sleep_logs` collection
3. **Audio System**: Integrate media files in `RelaxMode.jsx`
4. **Map Logic**: Generate nodes based on user milestones
5. **Analytics**: Add charts/graphs to `Dashboard.jsx`

## Production Checklist

- [ ] Update Firebase config with production credentials
- [ ] Set Firestore security rules
- [ ] Add environment variables for API keys
- [ ] Build and test: `npm run build`
- [ ] Deploy to Firebase Hosting or Vercel
- [ ] Configure custom domain
- [ ] Enable Firebase Analytics

## Notes

- All components are fully modular and reusable
- No dummy data or fake API calls included
- Responsive design with mobile breakpoints
- Accessibility-focused color contrasts
- Animations use Framer Motion for performance
