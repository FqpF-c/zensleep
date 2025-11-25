export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Dark mode colors - Updated to match Figma design
        dark: {
          bg: '#0f0f0f', // Deep charcoal black
          bgLight: '#18181b', // zinc-900
          card: '#18181b', // zinc-900 - Dark zinc
          cardHover: '#27272a', // zinc-800
          border: 'rgba(39, 39, 42, 0.5)', // zinc-800/50
          sidebar: '#18181b', // zinc-900
        },
        // Neon accent colors
        neon: {
          pink: '#FF0080',
          pinkLight: '#FF3399',
          cyan: '#00E5FF',
          cyanLight: '#33EBFF',
          purple: '#8B5CF6',
          purpleLight: '#A78BFA',
          orange: '#FF6B35',
          blue: '#3B82F6',
        },
        // Chart colors
        chart: {
          gradient1: '#FF0080',
          gradient2: '#7928CA',
          bar1: '#00E5FF',
          bar2: '#FF6B35',
          bar3: '#8B5CF6',
          line: '#FF0080',
        },
      },
      backdropBlur: {
        xs: '2px',
      },
      boxShadow: {
        'glass': '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
        'glass-light': '0 8px 32px 0 rgba(255, 255, 255, 0.18)',
        'glow-teal': '0 0 20px rgba(20, 184, 166, 0.3)',
        'glow-blue': '0 0 20px rgba(59, 130, 246, 0.3)',
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        }
      }
    },
  },
  plugins: [],
}
