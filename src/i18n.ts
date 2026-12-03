import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from './locales/en'
import ru from './locales/ru'
import uk from './locales/uk'

export const languages = ['uk', 'ru', 'en'] as const
export type Lang = (typeof languages)[number]

export function detectLang(): Lang {
  const match = window.location.pathname.match(/^\/(uk|ru|en)(?:\/|$)/)
  return (match?.[1] as Lang | undefined) ?? 'uk'
}

i18n.use(initReactI18next).init({
  resources: {
    uk: { translation: uk },
    ru: { translation: ru },
    en: { translation: en },
  },
  lng: detectLang(),
  fallbackLng: 'uk',
  interpolation: { escapeValue: false },
  returnNull: false,
})

export default i18n
