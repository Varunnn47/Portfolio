// Shared easing: fast start, long soft landing
const ease = [0.16, 1, 0.3, 1]
// Blur is costly on phones, so small screens get the same motion without it
const isSmall = typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches
const blurIn = isSmall ? 'blur(0px)' : 'blur(10px)'
const blurOut = 'blur(0px)'

export const fadeIn = {
  hidden: { opacity: 0, y: 24, filter: blurIn },
  visible: (custom = 0) => ({
    opacity: 1,
    y: 0,
    filter: blurOut,
    transition: { duration: 0.9, delay: custom * 0.1, ease }
  })
}

export const slideUp = {
  hidden: { opacity: 0, y: 60, filter: blurIn },
  visible: {
    opacity: 1,
    y: 0,
    filter: blurOut,
    transition: { duration: 1, ease }
  }
}

export const slideDown = {
  hidden: { opacity: 0, y: -50, filter: blurIn },
  visible: {
    opacity: 1,
    y: 0,
    filter: blurOut,
    transition: { duration: 0.9, ease }
  }
}

export const scaleUp = {
  hidden: { opacity: 0, scale: 0.88, y: 40, filter: blurIn },
  visible: (custom = 0) => ({
    opacity: 1,
    scale: 1,
    y: 0,
    filter: blurOut,
    transition: { duration: 0.9, delay: custom * 0.12, ease }
  })
}

export const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.12, delayChildren: 0.15 }
  }
}

export const rotateIn = {
  hidden: { opacity: 0, rotate: -10, scale: 0.9 },
  visible: {
    opacity: 1,
    rotate: 0,
    scale: 1,
    transition: { duration: 0.8, ease }
  }
}

export const slideInLeft = {
  hidden: { opacity: 0, x: -90, filter: blurIn },
  visible: {
    opacity: 1,
    x: 0,
    filter: blurOut,
    transition: { duration: 1, ease }
  }
}

export const slideInRight = {
  hidden: { opacity: 0, x: 90, filter: blurIn },
  visible: {
    opacity: 1,
    x: 0,
    filter: blurOut,
    transition: { duration: 1, ease }
  }
}

export const underlineDraw = {
  hidden: { scaleX: 0, opacity: 0 },
  visible: {
    scaleX: 1,
    opacity: 1,
    transition: { duration: 0.9, delay: 0.3, ease }
  }
}

export const popIn = {
  hidden: { opacity: 0, scale: 0.5, y: 20 },
  visible: (custom = 0) => ({
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { type: 'spring', stiffness: 300, damping: 20, delay: custom * 0.05 }
  })
}
