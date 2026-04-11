/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html","./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ['Sora','sans-serif'],
        body: ['DM Sans','sans-serif'],
      },
      colors: {
        brand: {
          50:'#eef3ff',100:'#dce7ff',200:'#b9cfff',300:'#8aadff',
          400:'#5585ff',500:'#2d61f7',600:'#1a45e8',700:'#1534cc',
          800:'#172da6',900:'#182c85',950:'#111a50',
        },
        surface: {
          50:'#f8f9fc',100:'#f1f3f9',200:'#e4e8f2',300:'#cdd4e7',
          400:'#9aaac5',500:'#6b7fa0',600:'#4e5f7e',700:'#3a4a63',
          800:'#263349',900:'#172035',950:'#0d1320',
        },
      },
      boxShadow: {
        card: '0 1px 4px rgba(0,0,0,0.07),0 0 1px rgba(0,0,0,0.05)',
        'card-hover': '0 8px 24px rgba(0,0,0,0.10),0 0 1px rgba(0,0,0,0.05)',
        nav: '0 1px 0 rgba(0,0,0,0.07)',
      },
      keyframes: {
        fadeUp: { from:{opacity:'0',transform:'translateY(12px)'}, to:{opacity:'1',transform:'translateY(0)'} },
        fadeIn: { from:{opacity:'0'}, to:{opacity:'1'} },
        scaleIn: { from:{opacity:'0',transform:'scale(0.96)'}, to:{opacity:'1',transform:'scale(1)'} },
      },
      animation: {
        'fade-up': 'fadeUp 0.35s ease forwards',
        'fade-in': 'fadeIn 0.3s ease forwards',
        'scale-in': 'scaleIn 0.3s ease forwards',
      },
    },
  },
  plugins: [],
}
