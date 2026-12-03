import { useTranslation } from 'react-i18next'
import TelegramLink from './TelegramLink'

export default function MobileCta() {
  const { t } = useTranslation()

  return (
    <div className="mobile-cta">
      <TelegramLink placement="mobile-sticky">{t('cta.telegram')}</TelegramLink>
    </div>
  )
}
