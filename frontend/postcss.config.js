// postcss.config.js
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
    // PurgeCSS solo en producción
    ...(process.env.NODE_ENV === 'production' 
      ? {
          '@fullhuman/postcss-purgecss': {
            content: [
              './src/**/*.{js,jsx,ts,tsx,vue}',
              './index.html'
            ],
            defaultExtractor: (content) => {
              const broadMatches = content.match(/[^<>"'`\s]*[^<>"'`\s:]/g) || []
              const innerMatches = content.match(/[^<>"'`\s.(){}[\]#=%]*[^<>"'`\s.(){}[\]#=%:]/g) || []
              return broadMatches.concat(innerMatches)
            },
            safelist: {
              standard: [
                'html',
                'body',
                /^dark/,
                /^light/,
                /^theme-/
              ],
              deep: [
                /^bg-/,
                /^text-/,
                /^border-/,
                /^hover:/,
                /^focus:/,
                /^active:/,
                /^group-hover:/,
                /^md:/,
                /^lg:/,
                /^xl:/,
                /^2xl:/
              ],
              greedy: [
                /^skeleton/,
                /^spinner/,
                /^Toastify/,
                /^swal/,
                /^flatpickr/
              ]
            },
            keyframes: true,
            fontFace: true,
            variables: true
          }
        }
      : {}
    )
  }
}