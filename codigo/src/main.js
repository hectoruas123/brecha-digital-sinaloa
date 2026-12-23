import { createApp } from 'vue'
import { createPinia } from 'pinia'
import SisdaiComponentes from '@centrogeomx/sisdai-componentes'
import SisdaiMapas from '@centrogeomx/sisdai-mapas'
import '@fontsource-variable/montserrat'
import '@centrogeomx/sisdai-css/dist/sisdai.min.css'
import './estilos.css'
import App from './App.vue'

createApp(App).use(createPinia()).use(SisdaiComponentes).use(SisdaiMapas).mount('#app')
