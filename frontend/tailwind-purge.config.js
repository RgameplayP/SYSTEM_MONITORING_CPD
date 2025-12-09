// tailwind-purge.config.js - Configuración específica para Tailwind
export const purgeConfig = {
  // Archivos específicos a escanear
  content: [
    './src/**/*.{js,jsx,ts,tsx}',
    './public/index.html',
    './src/index.html'
  ],
  
  // Opciones específicas para Tailwind
  options: {
    // Safelist específica para componentes dinámicos
    safelist: {
      standard: [
        // Clases base
        'html', 'body', 'root', 'app', '#root', '#app',
        
        // Modos
        /^dark/, /^light/, /^theme-/,
        
        // Clases comunes de layout
        'container', 'mx-auto', 'px-4', 'py-2',
        
        // Clases de texto
        'text-center', 'text-left', 'text-right',
        'font-bold', 'font-normal', 'font-semibold',
        
        // Estados
        'active', 'disabled', 'selected', 'checked'
      ],
      
      deep: [
        // Patrones de utilidades Tailwind
        /^bg-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-/,
        /^text-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-/,
        /^border-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-/,
        
        // Breakpoints
        /^sm:/, /^md:/, /^lg:/, /^xl:/, /^2xl:/,
        
        // Estados interactivos
        /^hover:/, /^focus:/, /^active:/, /^group-hover:/, /^peer-hover:/
      ],
      
      greedy: [
        // Librerías UI
        /^Toastify/, /^react-toastify/,
        /^swal/, /^sweetalert/,
        /^flatpickr/, /^react-datepicker/,
        
        // Estados de carga
        /^loading/, /^skeleton/, /^spinner/,
        
        // Iconos
        /^fa-/, /^fas/, /^far/, /^fal/, /^fab/,
        /^material-icons/, /^material-symbols/,
        
        // Atributos ARIA y data
        /^aria-/, /^data-/
      ]
    },
    
    // Opciones de performance
    keyframes: true,
    fontFace: true,
    variables: true,
    rejected: false,
    stdin: false,
    stdout: false
  }
}