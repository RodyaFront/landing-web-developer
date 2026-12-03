import React from 'react'
import ReactDOM from 'react-dom/client'
import '@fontsource/unbounded/400.css'
import '@fontsource/unbounded/500.css'
import '@fontsource/unbounded/600.css'
import '@fontsource/golos-text/400.css'
import '@fontsource/golos-text/500.css'
import '@fontsource/golos-text/600.css'
import i18n from './i18n'
import './styles.css'
import App from './App'
import { initAnalytics } from './lib/analytics'
import { SoundProvider } from './sound/SoundProvider'

document.documentElement.lang = i18n.language
initAnalytics()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <SoundProvider>
      <App />
    </SoundProvider>
  </React.StrictMode>,
)
