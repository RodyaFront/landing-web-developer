import { useTranslation } from 'react-i18next'
import SoundToggle from './SoundToggle'
import TelegramLink from './TelegramLink'

const LANGS = [
  { code: 'uk', label: 'UA' },
  { code: 'ru', label: 'RU' },
  { code: 'en', label: 'EN' },
] as const

export default function Header() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language

  return (
    <header className="site-header">
      <div className="shell site-header__inner">
        <a className="wordmark" href={`/${lang}/`}>
          Rodion<span className="wordmark__dot" aria-hidden="true">.</span>
        </a>

        <nav className="site-nav" aria-label="Primary">
          <a href="#works">{t('nav.works')}</a>
          <a href="#services">{t('nav.services')}</a>
          <a href="#process">{t('nav.process')}</a>
          <a href="#faq">{t('nav.faq')}</a>
        </nav>

        <div className="site-header__actions">
          <SoundToggle />
          <div className="lang" role="group" aria-label="Language">
            {LANGS.map((item) => (
              <a
                key={item.code}
                href={`/${item.code}/`}
                className={item.code === lang ? 'is-active' : undefined}
                aria-current={item.code === lang ? 'page' : undefined}
              >
                {item.label}
              </a>
            ))}
          </div>
          <TelegramLink placement="header" className="btn--small" />
        </div>
      </div>
    </header>
  )
}
