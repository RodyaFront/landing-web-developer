import { useTranslation } from 'react-i18next'

type Point = {
  title: string
  text: string
}

export default function Experience() {
  const { t } = useTranslation()
  const points = t('experience.points', { returnObjects: true }) as Point[]

  return (
    <section className="section experience" data-room="experience">
      <div className="shell">
        <h2 className="experience__statement">{t('experience.title')}</h2>
        <p className="section__lead">{t('experience.lead')}</p>

        <div className="experience__points">
          {points.map((point) => (
            <div className="experience__point" key={point.title}>
              <h3>{point.title}</h3>
              <p>{point.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
