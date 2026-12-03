import { useTranslation } from 'react-i18next'

export default function Footer() {
  const { t } = useTranslation()

  return (
    <footer className="footer">
      <div className="shell footer__inner">
        <span>{t('footer.rights')}</span>
        <span>{t('footer.made')}</span>
        <div className="footer__links">
          <a href="https://t.me/RodyaYA" target="_blank" rel="noopener noreferrer">
            Telegram
          </a>
          <a href="https://github.com/RodyaFront" target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
        </div>
      </div>
    </footer>
  )
}
