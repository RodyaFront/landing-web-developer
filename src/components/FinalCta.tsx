import { useTranslation } from 'react-i18next'
import TelegramLink from './TelegramLink'

export default function FinalCta() {
  const { t } = useTranslation()

  return (
    <section id="contact" className="final" data-room="final">
      <div className="shell final__inner">
        <h2>{t('final.title')}</h2>
        <p>{t('final.text')}</p>
        <TelegramLink placement="final">{t('cta.discuss')}</TelegramLink>
        <p className="final__micro">{t('cta.micro')}</p>
      </div>
    </section>
  )
}
