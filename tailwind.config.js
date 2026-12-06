/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          'Oxygen',
          'Ubuntu',
          'Cantarell',
          'sans-serif',
        ],
      },
      colors: {
        gnota: {
          50: '#f0f7ff',
          100: '#e0effe',
          200: '#b9dffe',
          300: '#7cc3fd',
          400: '#36a2fa',
          500: '#0c87eb',
          600: '#0070cc',
          700: '#0059a4',
          800: '#034a86',
          900: '#083e6f',
          950: '#052749',
          canvas: '#f8fafc',
          card: '#ffffff',
          raised: '#f0f7ff',
          text: '#1e293b',
          secondary: '#64748b',
          muted: '#cbd5e1',
          border: '#e5e7eb',
          'border-muted': '#e2e8f0',
          'border-strong': '#7cc3fd',
          verified: '#15803d',
          'verified-bg': '#dcfce7',
          warning: '#b45309',
          'warning-bg': '#fef3c7',
          error: '#b91c1c',
          'error-bg': '#fee2e2',
        },
      },
      borderRadius: {
        xs: '4px',
        sm: '8px',
        md: '12px',
        lg: '16px',
      },
      boxShadow: {
        1: '0 1px 2px rgba(0,0,0,0.05)',
        2: '0 4px 6px -1px rgba(0,0,0,0.1)',
        3: '0 0 0 2px #e0effe',
      },
      transitionDuration: {
        150: '150ms',
      },
    },
  },
  plugins: [],
};
