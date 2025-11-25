# ZenSleep Design System

## Overview
ZenSleep features a modern, professional glassmorphic UI with dark and light themes, inspired by Apple's design language combined with analytical dashboard aesthetics.

---

## Color Palette

### Dark Mode (Default)
- **Background**: `#0a0e27` - Deep navy blue
- **Card Primary**: `#0f1419` - Dark charcoal
- **Card Secondary**: `#1a1f2e` - Lighter charcoal
- **Border Primary**: `#1e293b` - Subtle slate
- **Border Secondary**: `#334155` - Lighter slate

### Light Mode
- **Background**: `#f8fafc` - Soft blue-white
- **Card Primary**: `#ffffff` - Pure white
- **Card Secondary**: `#f1f5f9` - Light gray-blue
- **Border Primary**: `#e2e8f0` - Light gray
- **Border Secondary**: `#cbd5e1` - Medium gray

### Accent Colors
- **Teal**: `#14b8a6` (Dark) / `#2dd4bf` (Light)
- **Blue**: `#3b82f6` (Dark) / `#60a5fa` (Light)
- **Purple**: `#8b5cf6` (Dark) / `#a78bfa` (Light)

---

## Typography

### Headings
- **H1**: 5xl (3rem) - Bold, tracking-tight
- **H2**: 3xl (1.875rem) - Bold
- **H3**: 2xl (1.5rem) - Bold
- **H4**: xl (1.25rem) - Semibold

### Body Text
- **Large**: text-lg (1.125rem)
- **Regular**: text-base (1rem)
- **Small**: text-sm (0.875rem)

### Font Weights
- **Bold**: 700
- **Semibold**: 600
- **Medium**: 500
- **Regular**: 400

---

## Glassmorphism Effects

### Card Styles
```css
backdrop-blur-2xl
bg-gradient-to-br from-dark-card/90 to-dark-cardLight/70 (dark)
bg-gradient-to-br from-light-card/95 to-light-cardLight/80 (light)
border border-dark-borderLight (dark)
border border-light-border (light)
shadow-glass (dark) / shadow-glass-light (light)
```

### Hover States
- Scale: `1.02` - Subtle lift
- Translate Y: `-4px` - Card elevation
- Border opacity: `50%` - Accent color glow
- Transition: `duration-300` with custom easing

---

## Component Library

### DashboardCard
**Purpose**: Display key metrics with icons and trends

**Features**:
- Animated entrance with staggered delays
- Hover effects: lift, scale, glow
- Icon container with backdrop blur
- Gradient progress bar on bottom edge
- Color variants: teal, blue, purple

**Usage**:
```jsx
<DashboardCard
  title="Average Sleep"
  value="7.5h"
  trend="+0.5h"
  icon={<SleepIcon />}
  color="teal"
  delay={0.4}
/>
```

### InsightCard
**Purpose**: Container for data insights and logs

**Features**:
- Glassmorphic background
- Side gradient indicator on hover
- Animated content transitions
- Flexible children support

**Usage**:
```jsx
<InsightCard title="Recent Sleep Logs" delay={0.8}>
  <LogItem time="Last night" duration="7h 45m" quality="Good" />
</InsightCard>
```

### BackgroundLayer
**Purpose**: Animated gradient background with optional image overlay

**Features**:
- Floating gradient orbs with pulse animations
- Optional background image at 10% opacity
- Multi-layer backdrop blur for depth
- Responsive to theme changes

**Props**:
- `backgroundImage` (optional): URL for background image

### Navbar
**Purpose**: Main navigation with glassmorphic design

**Features**:
- Floating 24px below top edge
- Animated logo with moon icon
- Pill-shaped nav links with hover states
- Gradient logout button
- Sticky positioning with z-50

### ThemeToggle
**Purpose**: Dark/light mode switcher

**Features**:
- Bottom-right corner positioning
- Rotation animation on theme switch
- Icon morph between moon and sun
- Hover effect: scale + rotate

### AuthCard
**Purpose**: Wrapper for authentication pages

**Features**:
- Floating icon badge above card
- Staggered entrance animations
- Enhanced glassmorphism
- Centered layout with relative positioning

---

## Animation System

### Entrance Animations
- **Initial**: `opacity: 0, y: 20-30, scale: 0.95`
- **Animate**: `opacity: 1, y: 0, scale: 1`
- **Duration**: `0.5-0.6s`
- **Easing**: `[0.22, 1, 0.36, 1]` (custom cubic-bezier)

### Hover Effects
- **Scale**: `1.02-1.05`
- **Translate Y**: `-2px to -4px`
- **Transition**: `300ms`

### Stagger Delays
- Cards: `index * 0.1 + base_delay`
- Form steps: `0.2s between elements`

### Custom Keyframes
- **Float**: Vertical bounce (0px → -10px → 0px)
- **Pulse-slow**: Opacity pulse over 4s
- **Rotate**: 360° continuous rotation

---

## Shadows & Glows

### Glass Shadows
- **Dark**: `0 8px 32px 0 rgba(31, 38, 135, 0.37)`
- **Light**: `0 8px 32px 0 rgba(255, 255, 255, 0.18)`

### Accent Glows
- **Teal**: `0 0 20px rgba(20, 184, 166, 0.3)`
- **Blue**: `0 0 20px rgba(59, 130, 246, 0.3)`

---

## Spacing System

### Container
- **Max Width**: `7xl` (80rem / 1280px)
- **Padding X**: 6 (1.5rem)
- **Padding Top**: 32 (8rem)
- **Padding Bottom**: 16 (4rem)

### Card Spacing
- **Padding**: 6-10 (1.5rem - 2.5rem)
- **Gap**: 6 (1.5rem) for grids
- **Margin Bottom**: 12 (3rem) between sections

### Navbar
- **Top Offset**: 6 (1.5rem)
- **Padding**: 8 (2rem) horizontal, 5 (1.25rem) vertical
- **Max Width**: `7xl`

---

## Responsive Breakpoints

- **sm**: 640px
- **md**: 768px
- **lg**: 1024px
- **xl**: 1280px

### Grid Layouts
- **Dashboard Cards**: 1 col (mobile) → 2 cols (md) → 4 cols (lg)
- **Insight Cards**: 1 col (mobile) → 2 cols (lg)
- **Info Cards**: 1 col (mobile) → 3 cols (md)

---

## Interaction States

### Buttons
**Primary (Gradient)**:
- Normal: Gradient background, white text
- Hover: Scale 1.05, glow shadow
- Active: Scale 0.95

**Secondary (Outlined)**:
- Normal: Transparent bg, border, colored text
- Hover: Background opacity 10-20%, scale 1.02
- Active: Scale 0.98

### Links
- Normal: Gray text
- Hover: Accent color, background with 50% opacity
- Active: Scale 0.95

### Cards
- Normal: Border with base color
- Hover: Accent border at 50% opacity, lift -4px
- Active: No additional state

---

## Accessibility

### Color Contrast
- **Dark Mode**: White text on dark backgrounds (18:1 ratio)
- **Light Mode**: Dark text on light backgrounds (15:1 ratio)
- **Accent Colors**: WCAG AA compliant

### Focus States
- Ring: 2px with 20% accent opacity
- Outline: None (using ring instead)
- Visible focus indicators on all interactive elements

### Keyboard Navigation
- Tab order follows visual flow
- Skip links available
- Escape key closes modals

---

## Best Practices

### Do's
- Use glassmorphic cards for all content containers
- Apply staggered animations for lists
- Keep hover effects subtle (scale 1.02-1.05)
- Use gradient buttons for primary actions
- Implement smooth theme transitions

### Don'ts
- Avoid flashy animations or jarring movements
- Don't use pure black or pure white backgrounds
- Don't mix glassmorphism with solid backgrounds
- Avoid neon or oversaturated colors
- Don't skip entrance animations on page load

---

## Integration Guide

### Adding New Pages
1. Import `BackgroundLayer` and `Navbar`
2. Wrap content in relative container
3. Use consistent padding: `pt-32 pb-16`
4. Apply entrance animations with delays

### Creating New Components
1. Use `useTheme()` hook for color variants
2. Wrap in `motion.div` for animations
3. Apply glassmorphic styling pattern
4. Add hover states with Framer Motion
5. Include dark/light mode conditionals

### Theme-Aware Styling
```jsx
const { isDark } = useTheme();

className={`
  ${isDark 
    ? 'bg-dark-card/80 border-dark-border text-white' 
    : 'bg-light-card/80 border-light-border text-gray-900'
  }
`}
```

---

## Performance Considerations

- **Backdrop Blur**: Use sparingly, limited to main containers
- **Animations**: Hardware-accelerated transforms only
- **Images**: Lazy load background images
- **Gradients**: CSS gradients over image-based
- **Shadows**: Use box-shadow (GPU-accelerated)

---

## Future Enhancements

- Custom cursor effects
- Micro-interactions on form inputs
- Skeleton loaders for async content
- Toast notifications with glassmorphism
- Enhanced data visualizations with D3.js
- Parallax scrolling effects
