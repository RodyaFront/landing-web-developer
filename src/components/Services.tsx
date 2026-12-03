import { useTranslation } from 'react-i18next'

type ServiceItem = {
  title: string
  description: string
  duration: string
}

export default function Services() {
  const { t } = useTranslation()
  const items = t('services.items', { returnObjects: true }) as ServiceItem[]
  const scenarios = t('services.botScenarios', { returnObjects: true }) as string[]

  return (
    <section id="services" className="section services" data-room="services">
      <div className="shell">
        <header className="section__head">
          <h2 className="section__title">{t('services.title')}</h2>
          <p className="section__lead">{t('services.lead')}</p>
        </header>

        <ul className="service-list">
          {items.map((item) => (
            <li className="service" key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              <span className="service__duration">{item.duration}</span>
            </li>
          ))}
        </ul>

        <div className="scenarios">
          <span className="scenarios__label">{t('services.botLabel')}</span>
          <ul>
            {scenarios.map((scenario) => (
              <li key={scenario}>{scenario}</li>
            ))}
          </ul>
        </div>
        <p className="services__note">{t('services.note')}</p>
      </div>
    </section>
  )
}
