# ZenSleep - React + Firebase Edition

A modern, professional sleep tracking and AI-driven stress analysis web application with glassmorphic UI design.

## ✨ Latest Update: Complete UI Redesign

ZenSleep now features a sophisticated glassmorphic design system inspired by Apple's design language, with enhanced animations, better user experience, and a polished professional aesthetic.

**Key Design Features**:
- 🎨 Glassmorphic UI with backdrop blur effects
- ✨ Smooth Framer Motion animations with staggered delays
- 🌓 Enhanced dark/light theme system with gradient accents
- 📊 Professional analytical dashboard components
- 🎯 Apple-inspired minimalist design patterns

## Features

### Core Functionality
- **Firebase Authentication**: Email/Password and Google Sign-In
- **Firestore Database**: Secure cloud storage for user data
- **Personalized Onboarding**: 4-question interactive flow for new users
- **Personalized Map**: Visual representation of sleep improvement journey
- **AI Integration Ready**: Placeholders for Gemini API integration

### Design & UI
- **Glassmorphic Design**: Translucent cards with backdrop blur and gradients
- **Dark/Light Theme**: Smooth theme switching with persistent storage
- **Animated Components**: Staggered entrance animations with custom easing
- **Responsive Layout**: Mobile-first design with breakpoint optimization
- **Professional Typography**: Clear hierarchy with generous spacing

### Component Library
- **DashboardCard**: Metric display with icons, trends, and hover effects
- **InsightCard**: Flexible container for data visualization
- **BackgroundLayer**: Animated gradient background system
- **Enhanced Navbar**: Floating glassmorphic navigation
- **Theme Toggle**: Animated dark/light mode switcher

## Tech Stack

- **Frontend**: React 18 + Vite
- **Styling**: TailwindCSS + Framer Motion
- **Design**: Glassmorphism + Apple-inspired aesthetics
- **Backend**: Firebase (Auth + Firestore)
- **Routing**: React Router v6
- **Animations**: Custom easing functions with hardware acceleration

## Project Structure

```
src/
├── components/
│   ├── Navbar.jsx
│   ├── ThemeToggle.jsx
│   ├── AuthCard.jsx
│   └── OnboardingForm.jsx
├── pages/
│   ├── Login.jsx
│   ├── Register.jsx
│   ├── ForgotPassword.jsx
│   ├── Onboarding.jsx
│   ├── Dashboard.jsx
│   ├── Map.jsx
│   ├── Logs.jsx
│   ├── Recommendations.jsx
│   ├── RelaxMode.jsx
│   └── Profile.jsx
├── context/
│   ├── AuthContext.jsx
│   └── ThemeContext.jsx
├── firebase/
│   └── firebaseConfig.js
├── styles/
│   └── global.css
├── App.jsx
└── main.jsx
```

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Firebase

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or select an existing one
3. Enable Authentication (Email/Password and Google Sign-In)
4. Create a Firestore database
5. Get your Firebase configuration

### 3. Update Firebase Config

Open `src/firebase/firebaseConfig.js` and replace the placeholders:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

### 4. Run Development Server

```bash
npm run dev
```

The app will open at `http://localhost:3000`

### 5. Build for Production

```bash
npm run build
```

## User Flow

1. **Registration**: New users sign up via email/password or Google
2. **Onboarding**: First-time users complete a 4-question personalized setup
3. **Dashboard**: View sleep analytics and AI insights
4. **Map**: Visualize sleep improvement journey
5. **Additional Features**: Logs, Recommendations, Relax Mode, Profile

## Onboarding Questions

1. **Sleep Schedule**: Bedtime and duration preferences
2. **Energy Drinks**: Coffee, tea, or other energy drink consumption
3. **Profession**: Current occupation (affects recommendations)
4. **Medical Conditions**: Optional health information

## Theme System

- **Dark Mode** (Default): Deep charcoal with teal/blue accents
- **Light Mode**: Neutral whites with cool gray layers
- Toggle button in bottom-right corner

## Firestore Data Structure

```
users/{userId}
├── email: string
├── createdAt: timestamp
├── onboardingComplete: boolean
└── onboarding: {
    ├── bedtime: string
    ├── sleepDuration: number
    ├── hasFixedSchedule: boolean
    ├── energyDrinks: string[]
    ├── customDrink: string
    ├── profession: string
    ├── customProfession: string
    └── medicalConditions: string
}
```

## Future Integration Points

- **AI Analysis**: Gemini API integration placeholder ready
- **Sleep Logging**: Backend connection points prepared
- **Recommendations**: Personalized insights based on onboarding data
- **Calming Audio**: Media player framework ready
- **Map Dynamics**: Node generation based on user progress

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## Environment Requirements

- Node.js 16+ 
- npm or yarn
- Modern web browser with ES6+ support

## Design Philosophy

- **Glassmorphism**: Multi-layer translucent panels with backdrop blur
- **Apple-Inspired**: Minimalist design with smooth animations
- **Analytical**: Data-first approach with clear visualization
- **Professional**: Desaturated colors with gradient accents
- **Responsive**: Mobile-first, adaptive layouts
- **Accessible**: WCAG AA compliant, keyboard navigation

## Documentation

- **DESIGN_SYSTEM.md**: Complete design system reference
- **REDESIGN_SUMMARY.md**: Detailed overview of UI improvements
- **SETUP_GUIDE.md**: Step-by-step setup instructions
- **PROJECT_STRUCTURE.md**: File organization and architecture

## Notes

- CSS lint warnings for Tailwind directives (`@tailwind`, `@apply`) are expected and safe to ignore
- Firebase config in `src/firebase/firebaseConfig.js` must be updated with your credentials
- All routes are protected with authentication guards
- First-time users must complete onboarding before accessing features
- Theme preference is saved to localStorage
- All animations are hardware-accelerated for performance

## License

Private project for ZenSleep application.
