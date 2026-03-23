import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // the customized names for handling the Light and Dark mode through the CSS variables)
        page: 'var(--bg-primary)', 
        surface: 'var(--bg-secondary)',
        sunken: 'var(--bg-tertiary)',

        main: 'var(--text-primary)',
        subtle: 'var(--text-secondary)',
        muted: 'var(--text-muted)',

        border: 'var(--border)',  
        
        brand: {
          DEFAULT: 'var(--brand)',      
          hover: 'var(--brand-hover)', 
            50:  '#f0fdf4', 
            100: '#dcfce7',
            500: '#22c55e',
            600: '#16a34a',
        },
        ring: 'var(--ring)',
      },
      fontFamily: {
        // Setting the 'DM Sans' as the default sans font
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
        // The custom key for headings
        display: ['Syne', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        shopify: '8px',
      },
    },
  },
  plugins: [],
}

export default config
