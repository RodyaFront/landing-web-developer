import { useEffect, useRef, type KeyboardEvent, type TouchEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { workImages } from '../data/works'
import TelegramLink from './TelegramLink'

export type LightboxItem = {
  slug: string
  title: string
  category: string
  task: string
  focus: string
  live?: boolean
  liveUrl?: string
}

type Props = {
  items: LightboxItem[]
  index: number | null
  onClose: () => void
  onPrev: () => void
  onNext: () => void
}

export default function Lightbox({ items, index, onClose, onPrev, onNext }: Props) {
  const { t } = useTranslation()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const touchX = useRef<number | null>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (index !== null) {
      if (!dialog.open) dialog.showModal()
      document.body.classList.add('lightbox-open')
    } else {
      if (dialog.open) dialog.close()
      document.body.classList.remove('lightbox-open')
    }
  }, [index])

  useEffect(() => () => document.body.classList.remove('lightbox-open'), [])

  const active = index === null ? null : items[index]
  const image = active ? workImages[active.slug] : null
  const isTall = Boolean(image?.expanded)
  const asset = active ? (isTall ? `${active.slug}-expanded` : active.slug) : ''
  const large = isTall ? image?.expanded?.w ?? 1600 : image?.large ?? 1600

  const handleKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      onPrev()
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      onNext()
    }
  }

  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    touchX.current = event.touches[0]?.clientX ?? null
  }

  const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    if (touchX.current === null) return
    const endX = event.changedTouches[0]?.clientX ?? touchX.current
    const delta = endX - touchX.current
    if (Math.abs(delta) > 50) {
      if (delta > 0) onPrev()
      else onNext()
    }
    touchX.current = null
  }

  return (
    <dialog
      ref={dialogRef}
      className="lightbox"
      aria-labelledby="lightbox-title"
      onClose={onClose}
      onKeyDown={handleKeyDown}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      {active && image ? (
        <div
          className="lightbox__inner"
          onClick={(event) => {
            if (event.target === event.currentTarget) onClose()
          }}
        >
          <div className="lightbox__bar">
            <span className="lightbox__counter" aria-live="polite">
              {index === null ? 0 : index + 1} / {items.length}
            </span>
            <button
              type="button"
              className="lightbox__close"
              onClick={onClose}
              aria-label={t('lightbox.close')}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>

          <div
            className="lightbox__stage"
            onClick={(event) => {
              if (event.target === event.currentTarget) onClose()
            }}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <button
              type="button"
              className="lightbox__nav lightbox__nav--prev"
              onClick={onPrev}
              aria-label={t('lightbox.prev')}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </button>

            <figure
              className={`lightbox__figure ${isTall ? 'lightbox__figure--tall' : ''}`}
            >
              <img
                className={`lightbox__image ${isTall ? 'lightbox__image--tall' : ''}`}
                src={`/works/${asset}-${large}.webp`}
                srcSet={`/works/${asset}-800.webp 800w, /works/${asset}-${large}.webp ${large}w`}
                sizes="(max-width: 980px) 100vw, 70vw"
                width={image.expanded?.w ?? image.w}
                height={image.expanded?.h ?? image.h}
                alt={`${active.title}, ${active.category}`}
                decoding="async"
              />
            </figure>

            <aside className="lightbox__info">
              <span
                className={`lightbox__tag ${active.live ? 'lightbox__tag--live' : ''}`.trim()}
              >
                {active.live ? t('works.live') : t('works.concept')}
              </span>
              <h2 className="lightbox__title" id="lightbox-title">
                {active.title}
              </h2>
              <p className="lightbox__category">{active.category}</p>

              <dl className="lightbox__facts">
                <div>
                  <dt>{t('lightbox.taskLabel')}</dt>
                  <dd>{active.task}</dd>
                </div>
                <div>
                  <dt>{t('lightbox.focusLabel')}</dt>
                  <dd>{active.focus}</dd>
                </div>
                <div>
                  <dt>{t('lightbox.roleLabel')}</dt>
                  <dd>{active.live ? t('lightbox.roleLive') : t('lightbox.roleValue')}</dd>
                </div>
                <div>
                  <dt>{t('lightbox.toolLabel')}</dt>
                  <dd>{active.live ? t('lightbox.toolLive') : t('lightbox.toolValue')}</dd>
                </div>
              </dl>

              {isTall ? <p className="lightbox__hint">{t('lightbox.scrollHint')}</p> : null}

              <TelegramLink placement={`lightbox-${active.slug}`} className="btn--small">
                {t('lightbox.cta')}
              </TelegramLink>

              {active.liveUrl ? (
                <a
                  className="btn btn--ghost btn--small lightbox__visit"
                  href={active.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t('works.visit')}
                </a>
              ) : null}
            </aside>

            <button
              type="button"
              className="lightbox__nav lightbox__nav--next"
              onClick={onNext}
              aria-label={t('lightbox.next')}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M9 6l6 6-6 6" />
              </svg>
            </button>
          </div>
        </div>
      ) : null}
    </dialog>
  )
}
