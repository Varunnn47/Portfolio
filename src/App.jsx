import { useCallback, useState } from 'react'
import { MotionConfig } from 'framer-motion'

import Toast from './components/Toast'
import ZipperIntro from './components/ZipperIntro'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Projects from './components/Projects'
import About from './components/About'
import Experience from './components/Experience'
import Achievements from './components/Achievements'
import GitHubContributions from './components/GitHubContributions'

import Contact from './components/Contact'
import Footer from './components/Footer'
import ChatBot from './components/ChatBot'

import { useToast } from './hooks/useToast'
import { ThemeProvider } from './contexts/ThemeContext'

const App = () => {
  const { toasts, addToast, removeToast } = useToast()
  const [ready, setReady] = useState(false)
  const handleOpen = useCallback(() => setReady(true), [])

  return (
    <ThemeProvider>
      <MotionConfig reducedMotion="user">
        {/* Clip cards waiting off-screen to slide in; they would widen the page on phones */}
        <div className="min-h-screen overflow-x-clip bg-white dark:bg-dark-custom transition-colors">

          <ZipperIntro onOpen={handleOpen} />
          <Toast toasts={toasts} removeToast={removeToast} />

          <Navbar />
          <main>
            <Hero ready={ready} />
            <About />
            <Experience />
            <Projects />
            <GitHubContributions />
            <Achievements />
            <Contact addToast={addToast} />
          </main>
          <Footer />
          <ChatBot />
        </div>
      </MotionConfig>
    </ThemeProvider>
  )
}

export default App
