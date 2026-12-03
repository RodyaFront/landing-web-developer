import { useState, type CSSProperties } from 'react'
import { useTranslation } from 'react-i18next'
import { workImages } from '../data/works'
import Lightbox from './Lightbox'
import TelegramLink from './TelegramLink'

type WorkItem = {
  slug: string
  title: string
  category: string
  task: string
  focus: string
  live?: boolean
  liveUrl?: string
}

const FEATURED = new Set(['hostmetrics', 'fastbite'])

function ExpandIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
    </svg>
  )
}

export default function Works() {
  const { t } = useTranslation()
  const items = t('works.items', { returnObjects: true }) as WorkItem[]
  const [activeIndex, setActiveIndex] = useState<number | null>(null)

  const featured = items.filter((item) => FEATURED.has(item.slug))
  const rest = items.filter((item) => !FEATURED.has(item.slug))

  const indexOf = (slug: string) => items.findIndex((item) => item.slug === slug)

  const showPrev = () =>
    setActiveIndex((current) =>
      current === null ? current : (current - 1 + items.length) % items.length,
    )

  const showNext = () =>
    setActiveIndex((current) =>
      current === null ? current : (current + 1) % items.length,
    )

  return (
    <section id="works" className="section works" data-room="works">
      <div className="shell">
        <header className="section__head">
          <h2 className="section__title">{t('works.title')}</h2>
          <p className="section__lead">{t('works.lead')}</p>
        </header>

        <p className="works__disclaimer">{t('works.disclaimer')}</p>

        <div className="works__live-links">
          <span className="works__live-label">{t('works.liveProof')}</span>
          {items
            .filter((item) => item.live && item.liveUrl)
            .map((item) => (
              <a
                key={item.slug}
                href={item.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                {item.title} <span aria-hidden="true">↗</span>
              </a>
            ))}
        </div>

        <h3 className="works__subhead">{t('works.featuredLabel')}</h3>

        <div className="works__featured">
          {featured.map((item, index) => {
            const image = workImages[item.slug] ?? { w: 1600, h: 1200 }
            const large = image.large ?? 1600
            return (
              <article
                className={`feature ${index % 2 === 1 ? 'feature--reverse' : ''}`}
                key={item.slug}
                data-work-slug={item.slug}
              >
                <button
                  type="button"
                  className="feature__media"
                  data-accent={image.accent}
                  onClick={() => setActiveIndex(indexOf(item.slug))}
                  aria-haspopup="dialog"
                  aria-label={`${item.title}, ${item.category}. ${t('lightbox.open')}`}
                >
                  <img
                    src={`/works/${item.slug}-800.webp`}
                    srcSet={`/works/${item.slug}-800.webp 800w, /works/${item.slug}-${large}.webp ${large}w`}
                    sizes="(max-width: 980px) 100vw, 58vw"
                    width={image.w}
                    height={image.h}
                    alt={`${item.title}, ${item.category}`}
                    loading="lazy"
                    decoding="async"
                  />
                  <span className="feature__open" aria-hidden="true">
                    <ExpandIcon />
                  </span>
                </button>

                <div className="feature__body">
                  <span className="feature__tag">
                    {item.live ? t('works.live') : t('works.concept')}
                  </span>
                  <h4 className="feature__title">{item.title}</h4>
                  <p className="feature__category">{item.category}</p>

                  <dl className="feature__facts">
                    <div>
                      <dt>{t('lightbox.taskLabel')}</dt>
                      <dd>{item.task}</dd>
                    </div>
                    <div>
                      <dt>{t('lightbox.focusLabel')}</dt>
                      <dd>{item.focus}</dd>
                    </div>
                  </dl>

                  <p className="feature__meta">
                    <span>{t('lightbox.roleLabel')}: {t('lightbox.roleValue')}</span>
                    <span>{t('lightbox.toolLabel')}: {t('lightbox.toolValue')}</span>
                  </p>

                  <button
                    type="button"
                    className="btn btn--ghost btn--small feature__cta"
                    onClick={() => setActiveIndex(indexOf(item.slug))}
                  >
                    {t('works.open')}
                  </button>
                </div>
              </article>
            )
          })}
        </div>

        <h3 className="works__subhead">{t('works.othersLabel')}</h3>

        <div className="works__grid">
          {rest.map((item) => {
            const image = workImages[item.slug] ?? { w: 1600, h: 1200 }
            const large = image.large ?? 1600
            return (
              <figure className="work" key={item.slug} data-work-slug={item.slug}>
                <button
                  type="button"
                  className="work-card"
                  data-accent={image.accent}
                  style={{ '--work-accent': image.accent } as CSSProperties}
                  onClick={() => setActiveIndex(indexOf(item.slug))}
                  aria-haspopup="dialog"
                  aria-label={`${item.title}, ${item.category}. ${t('lightbox.open')}`}
                >
                  <span className="work-card__frame">
                    <img
                      src={`/works/${item.slug}-800.webp`}
                      srcSet={`/works/${item.slug}-800.webp 800w, /works/${item.slug}-${large}.webp ${large}w`}
                      sizes="(max-width: 720px) 100vw, (max-width: 1599px) 50vw, 33vw"
                      width={image.w}
                      height={image.h}
                      alt={`${item.title}, ${item.category}`}
                      loading="lazy"
                      decoding="async"
                    />
                    <span className="work-card__open" aria-hidden="true">
                      <ExpandIcon />
                    </span>
                  </span>
                  <span className="work-card__caption">
                    <span className="work-card__title">{item.title}</span>
                    <span className="work-card__category">{item.category}</span>
                    {item.live ? (
                      <span className="work-card__live">{t('works.live')}</span>
                    ) : null}
                  </span>
                </button>
              </figure>
            )
          })}
        </div>

        <div className="works-cta">
          <div className="works-cta__copy">
            <h3>{t('worksCta.title')}</h3>
            <p>{t('worksCta.text')}</p>
          </div>
          <TelegramLink placement="works-cta">{t('worksCta.button')}</TelegramLink>
        </div>

        <Lightbox
          items={items}
          index={activeIndex}
          onClose={() => setActiveIndex(null)}
          onPrev={showPrev}
          onNext={showNext}
        />
      </div>
    </section>
  )
}
