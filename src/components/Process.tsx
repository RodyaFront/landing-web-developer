import { useTranslation } from 'react-i18next'

type Step = {
  title: string
  text: string
}

export default function Process() {
  const { t } = useTranslation()
  const steps = t('process.steps', { returnObjects: true }) as Step[]

  return (
    <section id="process" className="section process" data-room="process">
      <div className="shell">
        <h2 className="section__title">{t('process.title')}</h2>

        <div className="process__steps">
          {steps.map((step, index) => (
            <div className="step" key={step.title}>
              <span className="step__num" aria-hidden="true">
                {index + 1}
              </span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
