import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { track } from '../lib/analytics'

type Props = {
  placement: string
  children?: ReactNode
  className?: string
  variant?: 'primary' | 'ghost'
}

export default function TelegramLink({
  placement,
  children,
  className = '',
  variant = 'primary',
}: Props) {
  const { t } = useTranslation()
  const href = `https://t.me/RodyaYA?text=${encodeURIComponent(t('cta.prefill'))}`

  return (
    <a
      className={`btn btn--${variant} ${className}`.trim()}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => track('telegram_click', { placement })}
    >
      {children ?? t('cta.telegram')}
    </a>
  )
}
