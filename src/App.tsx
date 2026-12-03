import { useTranslation } from 'react-i18next'
import CursorLight from './components/CursorLight'
import DustField from './components/DustField'
import LightOcclusion from './components/LightOcclusion'
import RoomLight from './components/RoomLight'
import Header from './components/Header'
import Hero from './components/Hero'
import Works from './components/Works'
import Services from './components/Services'
import Experience from './components/Experience'
import Process from './components/Process'
import Faq from './components/Faq'
import FinalCta from './components/FinalCta'
import Footer from './components/Footer'
import MobileCta from './components/MobileCta'

export default function App() {
  const { t } = useTranslation()

  return (
    <>
      <RoomLight />
      <CursorLight />
      <DustField />
      <LightOcclusion />
      <a className="skip-link" href="#main">
        {t('a11y.skip')}
      </a>
      <Header />
      <main id="main">
        <Hero />
        <Works />
        <Services />
        <Experience />
        <Process />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
      <MobileCta />
    </>
  )
}
