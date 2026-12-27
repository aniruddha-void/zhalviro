import { useRef } from 'react'
import Faq from './components/Faq'
import Footer from './components/Footer'
import Hero from './components/Hero'
import Navbar from './components/Navbar'
import Privacy from './components/Privacy'
import Process from './components/Process'
import Scanner from './components/Scanner'
import Tools from './components/Tools'

function App() {
  const scannerRef = useRef(null)

  const handleTestAssignment = () => {
    scannerRef.current?.openPreset('assignment')
  }

  const handleOpenInScanner = (presetKey) => {
    scannerRef.current?.openPreset(presetKey)
  }

  return (
    <>
      <Navbar />
      <main id="top">
        <Hero onOpenInScanner={handleOpenInScanner} />
        <Scanner ref={scannerRef} />
        <Process />
        <Tools onTestAssignment={handleTestAssignment} />
        <Privacy />
        <Faq />
      </main>
      <Footer />
    </>
  )
}

export default App
