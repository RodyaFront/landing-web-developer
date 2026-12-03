import { useState } from 'react'
import { useTranslation } from 'react-i18next'

type FaqItem = {
  q: string
  a: string
}

export default function Faq() {
  const { t } = useTranslation()
  const items = t('faq.items', { returnObjects: true }) as FaqItem[]
  const [open, setOpen] = useState<number | null>(null)

  return (
    <section id="faq" className="section faq" data-room="faq">
      <div className="shell">
        <h2 className="section__title">{t('faq.title')}</h2>

        <div className="faq__list">
          {items.map((item, index) => {
            const isOpen = open === index
            return (
              <div className="faq__item" key={item.q}>
                <button
                  type="button"
                  className="faq__trigger"
                  id={`faq-trigger-${index}`}
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${index}`}
                  onClick={() => setOpen(isOpen ? null : index)}
                >
                  <span>{item.q}</span>
                  <span className="faq__icon" aria-hidden="true">
                    +
                  </span>
                </button>
                <div
                  className={`faq__panel ${isOpen ? 'is-open' : ''}`}
                  id={`faq-panel-${index}`}
                  role="region"
                  aria-labelledby={`faq-trigger-${index}`}
                  aria-hidden={!isOpen}
                >
                  <div className="faq__panelInner">
                    <p>{item.a}</p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
