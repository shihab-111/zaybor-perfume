/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        leaf: { DEFAULT: '#881337', 600: '#6B0F2B', 700: '#FDA4AF', deep: '#2B0712' },
        wash: '#0A0507',
        surface: '#140A0E',
        elevated: '#1E0F15',
        sprout: '#2A111A',
        ink: '#FBF3F5',
        muted: '#B3929C',
        clay: '#FB7185'
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif']
      },
      boxShadow: {
        soft: '0 1px 2px rgba(0,0,0,.55), 0 14px 32px -12px rgba(0,0,0,.85)'
      },
      borderRadius: { xl2: '1.25rem' },
      opacity: { 4: '.04', 6: '.06', 8: '.08', 12: '.12', 15: '.15', 18: '.18' }
    }
  },
  plugins: []
};
