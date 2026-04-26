/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./*.{js,ts,jsx,tsx}",
        "./src/**/*.{js,ts,jsx,tsx}",
        "./components/**/*.{js,ts,jsx,tsx}",
        "./pages/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            keyframes: {
                'fade-in': {
                    '0%': { opacity: '0', transform: 'translateY(-10px)' },
                    '100%': { opacity: '1', transform: 'translateY(0)' },
                },
                'slide-down': {
                    '0%': { opacity: '0', height: '0' },
                    '100%': { opacity: '1', height: 'auto' },
                }
            },
            animation: {
                'fade-in': 'fade-in 0.4s ease-out forwards',
                'slide-down': 'slide-down 0.3s ease-out forwards',
                'spin-slow': 'spin 3s linear infinite',
            }
        },
    },
    plugins: [],
}
