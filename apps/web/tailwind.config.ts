import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        primary: { 50: '#EFF6FF', 100: '#DBEAFE', 200: '#BFDBFE', 300: '#93C5FD', 400: '#60A5FA', 500: '#3B82F6', 600: '#2563EB', 700: '#1D4ED8', 800: '#1E40AF', 900: '#1B3A6B', 950: '#172554' },
        success: { 50: '#F0FDF4', 500: '#22C55E', 700: '#16A34A' },
        warning: { 50: '#FFFBEB', 500: '#F59E0B', 700: '#D97706' },
        danger: { 50: '#FEF2F2', 500: '#EF4444', 700: '#DC2626' },
      },
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
    },
  },
  plugins: [],
};
export default config;
