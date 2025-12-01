/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: 'var(--color-primary)',
        secondary: 'var(--color-secondary)',
      },
      fontFamily: {
        montserrat: ['var(--font-montserrat)', 'sans-serif'],
        openSans: ['var(--font-open-sans)', 'sans-serif'],
      },
      // Réduire le nombre de breakpoints
      screens: {
        'sm': '640px',
        'md': '768px',
        'lg': '1024px',
        'xl': '1280px',
      },
    },
  },
  plugins: [],
  // Optimisations de compilation
  safelist: [
    // Ajouter les classes dynamiques si nécessaire
  ],
  // Désactiver les variantes inutilisées
  corePlugins: {
    // Exemple: désactiver les plugins inutilisés
  },
};
