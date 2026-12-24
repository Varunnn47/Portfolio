import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion'
import { ArrowRight, ChevronDown, FileText, Github, Linkedin, Mail } from 'lucide-react'
import Magnetic from './Magnetic'
import { fadeIn, staggerContainer } from '../utils/motionVariants'
import { profile } from '../Data/portfolioData'

const socials = [
  { icon: Github, href: profile.github, label: 'GitHub' },
  { icon: Linkedin, href: profile.linkedin, label: 'LinkedIn' },
  { icon: Mail, href: `mailto:${profile.email}`, label: 'Email' },
]

const roles = [
  'AI/ML Engineer & Full-Stack Developer',
  'LLM & AI Agent Builder',
  'Flutter & Supabase Developer',
]

const photoVariants = {
  hidden: { opacity: 0, scale: 0.82, rotate: -6, filter: 'blur(14px)' },
  visible: {
    opacity: 1,
    scale: 1,
    rotate: 0,
    filter: 'blur(0px)',
    transition: { duration: 1.2, delay: 0.3, ease: [0.16, 1, 0.3, 1] },
  },
}

const nameVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06, delayChildren: 0.25 } },
}

const letterVariants = {
  hidden: { y: '115%', rotate: 8 },
  visible: { y: '0%', rotate: 0, transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] } },
}

const AnimatedName = ({ text }) => (
  <motion.h1
    variants={nameVariants}
    aria-label={text}
    className="text-5xl sm:text-6xl lg:text-7xl text-gray-900 dark:text-white mb-2 md:mb-3 leading-tight font-bold tracking-tight"
  >
    {text.split(' ').map((word, w) => (
      <span key={w} aria-hidden="true" className="inline-block whitespace-nowrap mr-[0.25em] overflow-hidden align-bottom py-[0.08em] -my-[0.08em]">
        {word.split('').map((ch, c) => (
          <motion.span key={c} variants={letterVariants} className="inline-block">
            {ch}
          </motion.span>
        ))}
      </span>
    ))}
  </motion.h1>
)

const RotatingRole = () => {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const id = setInterval(() => setIndex(i => (i + 1) % roles.length), 3200)
    return () => clearInterval(id)
  }, [])

  return (
    <div className="relative h-8 md:h-9 mb-3 md:mb-4 overflow-hidden">
      <AnimatePresence mode="wait">
        <motion.p
          key={roles[index]}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -24 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          className="whitespace-nowrap text-[4.2vw] leading-8 sm:text-xl sm:leading-8 md:text-2xl font-semibold text-gray-900 dark:text-white"
        >
          {roles[index]}
        </motion.p>
      </AnimatePresence>
    </div>
  )
}

const Blob = ({ className, y, drift, duration }) => (
  <motion.div style={{ y }} className="absolute pointer-events-none" aria-hidden="true">
    <motion.div
      animate={{ x: drift, scale: [1, 1.12, 1] }}
      transition={{ duration, repeat: Infinity, ease: 'easeInOut' }}
      className={`rounded-full blur-3xl ${className}`}
    />
  </motion.div>
)

const Hero = ({ ready = true }) => {
  const { scrollY } = useScroll()
  const blobA = useTransform(scrollY, [0, 700], [0, -140])
  const blobB = useTransform(scrollY, [0, 700], [0, 110])
  const contentY = useTransform(scrollY, [0, 600], [0, -70])
  const contentFade = useTransform(scrollY, [0, 500], [1, 0.2])
  const cueOpacity = useTransform(scrollY, [0, 160], [1, 0])

  return (
    <section id="home" className="relative overflow-hidden section-padding min-h-screen flex items-center bg-white dark:bg-dark-custom">
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div className="absolute top-[8%] left-[4%]">
          <Blob y={blobA} drift={[0, 40, 0]} duration={11} className="w-72 h-72 bg-indigo-400/20 dark:bg-indigo-500/15" />
        </div>
        <div className="absolute bottom-[8%] right-[6%]">
          <Blob y={blobB} drift={[0, -50, 0]} duration={14} className="w-80 h-80 bg-sky-300/25 dark:bg-sky-500/10" />
        </div>
        <div className="absolute top-[45%] left-[48%]">
          <Blob y={blobA} drift={[0, 30, 0]} duration={17} className="w-56 h-56 bg-purple-300/20 dark:bg-purple-500/10" />
        </div>
      </div>
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate={ready ? 'visible' : 'hidden'}
        className="container-custom relative"
      >
        <motion.div style={{ y: contentY, opacity: contentFade }} className="grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-6 lg:gap-16 items-center max-w-6xl mx-auto px-4">
          {/* Left Content */}
          <motion.div variants={fadeIn} className="text-left order-1 lg:order-1">
            <motion.div className="mb-4 md:mb-6">
              <span className="inline-block px-3 md:px-4 py-2 bg-gray-100 dark:bg-gray-800 text-black dark:text-white rounded-full text-sm font-medium tracking-wide">
                Hello, I'm
              </span>
            </motion.div>

            <AnimatedName text="Varun Goud" />

            <motion.div variants={fadeIn}>
              <RotatingRole />
            </motion.div>

            <motion.p
              variants={fadeIn}
              custom={1}
              className="text-lg md:text-xl text-gray-600 dark:text-gray-300 mb-6 md:mb-8 leading-relaxed max-w-xl"
            >
              I build AI products end to end, from the model to the app people use.
            </motion.p>

            <motion.div
              variants={fadeIn}
              custom={3}
              className="flex flex-col sm:flex-row sm:items-center gap-5 sm:gap-6"
            >
              <Magnetic>
                <motion.a
                  href="#projects"
                  className="btn-primary group"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  View Projects
                  <ArrowRight size={20} className="transition-transform duration-300 group-hover:translate-x-1.5" />
                </motion.a>
              </Magnetic>

              <div className="flex items-center justify-center sm:justify-start gap-4">
                {socials.map((social) => {
                  const Icon = social.icon
                  return (
                    <motion.a
                      key={social.label}
                      href={social.href}
                      {...(social.href.startsWith('mailto:') ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
                      aria-label={social.label}
                      className="p-1 text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                      whileHover={{ scale: 1.15 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      <Icon size={22} />
                    </motion.a>
                  )
                })}

                <span className="h-6 w-px bg-gray-300 dark:bg-gray-600" aria-hidden="true" />

                <motion.a
                  href={profile.resume}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 p-1 font-medium text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <FileText size={20} />
                  Resume
                </motion.a>
              </div>
            </motion.div>
          </motion.div>

          {/* Right Content - Profile Image */}
          <motion.div
            variants={photoVariants}
            className="flex justify-center lg:justify-end order-2 lg:order-2"
          >
            <motion.div
              animate={{ y: [0, -12, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              className="relative"
            >
              <div className="relative w-64 h-64 md:w-80 md:h-80 rounded-full overflow-hidden shadow-2xl ring-4 ring-white dark:ring-dark-custom">
                <img
                  src="./profile-photo.jpg"
                  alt="Varun Goud"
                  width="320"
                  height="320"
                  className="w-full h-full object-cover"
                />
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      </motion.div>

      <motion.a
        href="#about"
        aria-label="Scroll to About"
        style={{ opacity: cueOpacity }}
        className="hidden sm:flex absolute bottom-24 left-1/2 -translate-x-1/2 text-gray-400 dark:text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors"
      >
        <motion.span animate={{ y: [0, 8, 0] }} transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}>
          <ChevronDown size={28} />
        </motion.span>
      </motion.a>
    </section>
  )
}

export default Hero
