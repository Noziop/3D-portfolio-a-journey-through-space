import { createApp } from 'vue'
import App from './App.vue'

// Importer les styles globaux
import './assets/main.css'

// Importer Font Awesome pour les icônes
import '@fortawesome/fontawesome-free/css/all.min.css'

// Créer et monter l'application Vue
const app = createApp(App)

app.mount('#app')
