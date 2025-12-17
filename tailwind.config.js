/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary_orange: {
          DEFAULT: '#ffa64d',  // lighter main accent
          100: '#ffc080',      // lighter hover
          200: '#ff8c1a',      // darker hover
        },
        neutral_gray: {
          50: '#ebebeb',       // page background
          100: '#c0c0c0',      // inputs, borders
          200: '#999999',      // text secondary
        },
        deep_blue: {
          100: '#3a6ea5',      // cards, navbars
          200: '#004e98',      // darker background or header
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
