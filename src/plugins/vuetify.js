/**
 * plugins/vuetify.js
 *
 * Framework documentation: https://vuetifyjs.com`
 */

// Styles
import '@mdi/font/css/materialdesignicons.css'
import 'vuetify/styles'

// Composables
import { createVuetify } from 'vuetify'

// https://vuetifyjs.com/en/introduction/why-vuetify/#feature-guides
export default createVuetify({
  theme: {
    defaultTheme: 'robustec',
    themes: {
      robustec: {
        dark: false,
        colors: {
          primary: '#1B3526',    // brand-900
          secondary: '#F58220',  // brand-500
          accent: '#DA471F',     // brand-600
          success: '#7DAD46',    // brand-400
          info: '#1B3526',
          warning: '#F58220',
          error: '#DA471F',
          background: '#FFFFFF',
          surface: '#F5F7F5',
        },
      },
    },
  },
  defaults: {
    VBtn: { color: 'primary', rounded: 'xl', height: 44 },
    VTextField: { variant: 'outlined', color: 'primary', density: 'comfortable' },
    VTextarea: { variant: 'outlined', color: 'primary', density: 'comfortable' },
    VSelect: { variant: 'outlined', color: 'primary', density: 'comfortable' },
    VAppBar: { color: 'primary', elevation: 1, density: 'comfortable' },
    VCard: { elevation: 1 },
    VChip: { color: 'secondary', variant: 'flat' },
  }
})