import './styles/settings.scss'
import App from './App.vue'
import { createApp } from 'vue'
import 'unfonts.css'
import router from './router'
import vuetify from './plugins/vuetify'

createApp(App)
    .use(router)
    .use(vuetify)
    .mount('#app')
