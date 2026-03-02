/** @type {import('tailwindcss').Config} */
module.exports = {
    darkMode: 'media',
    content: [
        './*.html',
        './*.php',
        './js/**/*.js',
        './app/index.html',
        './app/js/**/*.js',
        './app/css/**/*.css'
    ],
    theme: {
        extend: {
            colors: {
                'elios-blue': '#3B82F6',
                'elios-orange': '#F97316',
                'elios-dark': '#0F172A',
            }
        }
    },
    plugins: [],
}
