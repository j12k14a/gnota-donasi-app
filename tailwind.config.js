/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './resources/**/*.blade.php',
    './resources/**/*.tsx',
    './resources/**/*.ts',
  ],
  theme: {
    extend: {
      colors: {
        gnota: {
          blue: '#1C64A6',
          navy: '#104B82',
          sky: '#A9C1E3',
          yellow: '#FFEB3B',
          yellowText: '#1A4273',
          bg: '#F4F4F4',
          surface: '#F9F9F9',
          surfaceHigh: '#E9EFF6',
          surfaceHighest: '#DCE6F2',
          border: '#D0D9E6',
          text: '#1B2430',
          muted: '#4A5565',
          chip: '#E6EFF9',
          success: '#146C3B',
          successContainer: '#DCF5E6',
          warning: '#9A4B06',
          warningContainer: '#FDEEDB',
          danger: '#A61B1B',
          dangerContainer: '#FCE3E3',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        card: '24px',
        hero: '28px',
        pill: '9999px',
      },
      boxShadow: {
        m3: '0 1px 2px rgba(18, 35, 63, 0.06), 0 4px 12px rgba(18, 35, 63, 0.05)',
        m3Hover: '0 2px 6px rgba(18, 35, 63, 0.10), 0 8px 20px rgba(18, 35, 63, 0.08)',
      },
      transitionTimingFunction: {
        expressive: 'cubic-bezier(0.2, 0, 0, 1)',
      },
    },
  },
  plugins: [],
};
