import { useCallback, useEffect, useRef, useState } from 'react'
import { animate, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion'
import { ChevronDown, ChevronsDown } from 'lucide-react'

const MIN = 10 // handle resting position (% of screen height)
const GAP = 12 // half-width (% of screen width) of the V opening at the very top
const OPEN_AT = 55 // release past this and the zip finishes opening by itself
const AUTO_OPEN_MS = 2500 // opens by itself if nobody touches it

const TICKS = (offset) =>
  `repeating-linear-gradient(to bottom, transparent 0px, transparent ${offset}px, rgba(255,255,255,0.55) ${offset}px, rgba(255,255,255,0.55) ${offset + 2}px, transparent ${offset + 2}px, transparent 6px)`

const toothSvg = (y) =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='10' height='14'><rect x='0' y='${y}' width='10' height='5.4' rx='2.7' fill='#ff5a1f'/><rect x='1.6' y='${y + 0.9}' width='6' height='1.3' rx='.65' fill='white' opacity='.38'/></svg>`
  )}")`

const metalTooth = (y) =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='9' height='7'><defs><linearGradient id='g' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#d4d4d8'/><stop offset='.5' stop-color='#8b8b94'/><stop offset='1' stop-color='#3f3f46'/></linearGradient></defs><rect x='0.6' y='${y}' width='8.4' height='2.7' rx='1.35' fill='url(#g)'/></svg>`
  )}")`

// Looks. Pick one with <ZipperIntro variant="metal" | "line" | "chunky" />
const THEMES = {
  line: {
    panel: { backgroundColor: '#0a0a0b', backgroundImage: 'radial-gradient(90% 70% at 50% 40%, #16161a 0%, #0a0a0b 70%)' },
    shadow: 'drop-shadow(0 0 24px rgba(0,0,0,0.85))',
    edge: { stroke: '#a5b4fc', width: 1.5, glow: 'drop-shadow(0 0 6px rgba(129,140,248,0.8))' },
    left: <div className="absolute inset-y-0 w-[6px]" style={{ left: 'calc(50% - 6px)', backgroundImage: TICKS(0) }} />,
    right: <div className="absolute inset-y-0 w-[6px]" style={{ left: '50%', backgroundImage: TICKS(3) }} />,
    gapL: 'right-[calc(50%+22px)] sm:right-[calc(50%+44px)]',
    gapR: 'left-[calc(50%+22px)] sm:left-[calc(50%+44px)]',
    name: 'text-white',
    sub: 'text-zinc-400',
    hint: 'text-zinc-300',
    corner: 'text-zinc-400 hover:text-zinc-200',
    handle: (
      <div className="relative flex items-center justify-center w-12 h-12 sm:w-11 sm:h-11 rounded-full bg-white text-zinc-900 shadow-[0_10px_30px_rgba(0,0,0,0.6)]">
        <motion.span aria-hidden="true" className="absolute inset-0 rounded-full border border-white/60" animate={{ scale: [1, 1.7], opacity: [0.6, 0] }} transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }} />
        <ChevronsDown size={20} />
      </div>
    ),
  },
  metal: {
    panel: { backgroundColor: '#0a0a0b', backgroundImage: 'radial-gradient(90% 70% at 50% 40%, #16161a 0%, #0a0a0b 70%)' },
    shadow: 'drop-shadow(0 0 24px rgba(0,0,0,0.85))',
    edge: { stroke: 'transparent', width: 0, glow: 'none' },
    left: (
      <>
        <div className="absolute inset-y-0 w-[5px] bg-zinc-900" style={{ left: 'calc(50% - 14px)' }} />
        <div className="absolute inset-y-0 w-[9px]" style={{ left: 'calc(50% - 9px)', backgroundImage: metalTooth(0.4), backgroundSize: '9px 7px' }} />
      </>
    ),
    right: (
      <>
        <div className="absolute inset-y-0 w-[5px] bg-zinc-900" style={{ left: 'calc(50% + 9px)' }} />
        <div className="absolute inset-y-0 w-[9px]" style={{ left: '50%', backgroundImage: metalTooth(3.9), backgroundSize: '9px 7px' }} />
      </>
    ),
    gapL: 'right-[calc(50%+22px)] sm:right-[calc(50%+44px)]',
    gapR: 'left-[calc(50%+22px)] sm:left-[calc(50%+44px)]',
    handleY: '-49px',
    name: 'text-white',
    sub: 'text-zinc-400',
    hint: 'text-zinc-300',
    corner: 'text-zinc-400 hover:text-zinc-200',
    handle: (
      <svg width="34" height="87" viewBox="0 0 52 132" className="drop-shadow-[0_6px_10px_rgba(0,0,0,0.7)]">
        <defs>
          <linearGradient id="sl" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fafafa" />
            <stop offset="0.45" stopColor="#a1a1aa" />
            <stop offset="1" stopColor="#52525b" />
          </linearGradient>
          <linearGradient id="pl" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#71717a" />
            <stop offset="0.35" stopColor="#f4f4f5" />
            <stop offset="1" stopColor="#71717a" />
          </linearGradient>
        </defs>
        <path d="M8 4 H44 L38 48 Q26 56 14 48 Z" fill="url(#sl)" stroke="#3f3f46" strokeWidth="1.2" />
        <rect x="21" y="14" width="10" height="22" rx="5" fill="#18181b" opacity="0.85" />
        <rect x="21" y="48" width="10" height="10" rx="3" fill="url(#sl)" stroke="#3f3f46" strokeWidth="1" />
        <rect x="12" y="56" width="28" height="70" rx="12" fill="url(#pl)" stroke="#3f3f46" strokeWidth="1.2" />
        <rect x="20" y="68" width="12" height="34" rx="6" fill="#09090b" opacity="0.9" />
        <text x="26" y="118" textAnchor="middle" fontSize="9" fontWeight="700" fill="#27272a" fontFamily="Inter, sans-serif">VG</text>
      </svg>
    ),
  },
  chunky: {
    panel: { backgroundColor: '#f3efe7', backgroundImage: 'radial-gradient(90% 70% at 50% 40%, #fbf9f4 0%, #ece7dc 80%)' },
    shadow: 'drop-shadow(0 0 22px rgba(0,0,0,0.28))',
    edge: { stroke: '#1c1c1e', width: 3, glow: 'none' },
    left: (
      <>
        <div className="absolute inset-y-0 w-[8px] bg-[#1c1c1e]" style={{ left: 'calc(50% - 18px)' }} />
        <div className="absolute inset-y-0 w-[10px]" style={{ left: 'calc(50% - 10px)', backgroundImage: toothSvg(0.8), backgroundSize: '10px 14px' }} />
      </>
    ),
    right: (
      <>
        <div className="absolute inset-y-0 w-[8px] bg-[#1c1c1e]" style={{ left: 'calc(50% + 10px)' }} />
        <div className="absolute inset-y-0 w-[10px]" style={{ left: '50%', backgroundImage: toothSvg(7.8), backgroundSize: '10px 14px' }} />
      </>
    ),
    gapL: 'right-[calc(50%+34px)] sm:right-[calc(50%+58px)]',
    gapR: 'left-[calc(50%+34px)] sm:left-[calc(50%+58px)]',
    name: 'text-zinc-900',
    sub: 'text-zinc-600',
    hint: 'text-zinc-800 font-medium',
    corner: 'text-zinc-500 hover:text-zinc-900',
    handle: (
      <div className="relative flex items-center justify-center w-12 h-16 sm:w-11 sm:h-14 rounded-2xl bg-[#ff5a1f] text-white shadow-[0_10px_24px_rgba(0,0,0,0.35)] border-b-4 border-[#c93d0c]">
        <span aria-hidden="true" className="absolute top-2 w-3 h-1.5 rounded-full bg-black/25" />
        <ChevronsDown size={22} strokeWidth={3} />
        <span aria-hidden="true" className="absolute top-full -mt-1 w-6 h-8 rounded-b-full border-[4px] border-t-0 border-[#ff5a1f]" />
      </div>
    ),
  },
}

const ZipperIntro = ({ onOpen, variant = 'metal' }) => {
  const t = THEMES[variant] ?? THEMES.metal
  const prefersReduced = useReducedMotion()
  // No zip intro on phones: skip straight to the site
  const [isMobile] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches)
  // Only show the intro once per browser session
  const [seen] = useState(() => {
    try { return sessionStorage.getItem('zip-intro-seen') === '1' } catch { return false }
  })
  const reduce = prefersReduced || isMobile || seen
  const [done, setDone] = useState(false)
  const slide = useMotionValue(MIN)
  const exit = useMotionValue(0)
  const smooth = useSpring(slide, { stiffness: 220, damping: 32, mass: 0.7 })
  const opening = useRef(false)
  const dragging = useRef(false)
  const startY = useRef(0)
  const moved = useRef(0)
  const hint = useRef(null)
  const autoOpen = useRef(null)

  const leftClip = useTransform(smooth, s => `polygon(0 0, ${50 - GAP}% 0, 50% ${s}%, 50% 100%, 0 100%)`)
  const rightClip = useTransform(smooth, s => `polygon(${50 + GAP}% 0, 100% 0, 100% 100%, 50% 100%, 50% ${s}%)`)
  const leftX = useTransform(exit, e => `${-e * 100}%`)
  const rightX = useTransform(exit, e => `${e * 100}%`)
  const pullTop = useTransform(smooth, s => `${s}%`)
  const leftDrift = useTransform(smooth, [MIN, MIN + 40], [0, -60])
  const rightDrift = useTransform(smooth, [MIN, MIN + 40], [0, 60])
  const textOpacity = useTransform(smooth, [MIN + 8, MIN + 34], [1, 0])
  const fade = useTransform(exit, [0, 0.7, 1], [1, 1, 0])

  const finish = useCallback(async () => {
    if (opening.current) return
    opening.current = true
    clearTimeout(autoOpen.current)
    try { sessionStorage.setItem('zip-intro-seen', '1') } catch { /* private mode */ }
    hint.current?.stop()
    await animate(slide, 100, { duration: 0.7, ease: [0.45, 0, 0.2, 1] })
    onOpen()
    await animate(exit, 1, { duration: 0.95, ease: [0.76, 0, 0.24, 1] })
    document.body.style.overflow = ''
    setDone(true)
  }, [exit, onOpen, slide])

  const startAutoOpen = useCallback(() => {
    clearTimeout(autoOpen.current)
    autoOpen.current = setTimeout(finish, AUTO_OPEN_MS)
  }, [finish])

  useEffect(() => {
    if (reduce) {
      onOpen()
      return
    }
    if (done) return // the shortcuts below must not outlive the intro
    document.body.style.overflow = 'hidden'
    // Gentle bob so people notice the handle can be pulled
    hint.current = animate(slide, [MIN, MIN + 5, MIN], { duration: 1.8, repeat: Infinity, ease: 'easeInOut' })
    startAutoOpen()

    // Scrolling down opens it too, by wheel or by keyboard
    const onWheel = (e) => { if (e.deltaY > 0) finish() }
    const onKey = (e) => {
      if (!['Enter', ' ', 'ArrowDown', 'PageDown', 'Escape'].includes(e.key)) return
      e.preventDefault()
      finish()
    }
    window.addEventListener('wheel', onWheel, { passive: true })
    window.addEventListener('keydown', onKey)
    return () => {
      hint.current?.stop()
      clearTimeout(autoOpen.current)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [reduce, done, onOpen, slide, finish, startAutoOpen])

  const onDown = (e) => {
    if (opening.current) return
    hint.current?.stop()
    clearTimeout(autoOpen.current)
    dragging.current = true
    moved.current = 0
    startY.current = e.clientY
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const onMove = (e) => {
    if (!dragging.current) return
    moved.current = Math.max(moved.current, Math.abs(e.clientY - startY.current))
    slide.set(Math.min(100, Math.max(MIN, (e.clientY / window.innerHeight) * 100)))
  }
  const onUp = () => {
    if (!dragging.current) return
    dragging.current = false
    if (moved.current < 6 || slide.get() > OPEN_AT) finish() // a tap or a long pull both open it
    else {
      animate(slide, MIN, { type: 'spring', stiffness: 160, damping: 18 })
      startAutoOpen()
    }
  }

  if (done || reduce) return null

  const shadow = { filter: t.shadow }
  const glow = { filter: t.edge.glow }
  const enter = (delay) => ({
    initial: { opacity: 0, y: 22, filter: 'blur(8px)' },
    animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
    transition: { duration: 1.1, delay, ease: [0.16, 1, 0.3, 1] },
  })
  const hintText = 'text-[10px] sm:text-xs uppercase tracking-[0.3em] sm:tracking-[0.35em]'
  const name = 'text-[2.6rem] sm:text-6xl md:text-7xl font-bold tracking-tight leading-none'

  return (
    <motion.div
      role="dialog"
      aria-label="Varun Goud's portfolio. Opens by itself, or pull the zipper, scroll or press Enter."
      style={{ opacity: fade }}
      className="fixed inset-0 z-[100] overflow-hidden select-none"
    >
      {/* Left half */}
      <motion.div style={{ x: leftX, ...shadow }} className="absolute inset-0">
        <motion.div style={{ clipPath: leftClip, ...t.panel }} className="absolute inset-0">
          {t.left}
          <motion.div
            style={{ opacity: textOpacity, x: leftDrift }}
            className={`absolute inset-y-0 ${t.gapL} flex flex-col justify-center items-end text-right pointer-events-none pl-4`}
          >
            <motion.div {...enter(0.25)} className="flex flex-col items-end">
              <div aria-hidden="true" className={`${name} ${t.name}`}>Varun</div>
              <p className={`mt-3 text-xs sm:text-base ${t.sub}`}>AI/ML Engineer</p>
              <p className={`mt-10 sm:mt-14 ${hintText} ${t.hint}`}>Pull the zip</p>
            </motion.div>
          </motion.div>
        </motion.div>
        <svg className="absolute inset-0 w-full h-full pointer-events-none" style={glow}>
          <motion.line x1={`${50 - GAP}%`} y1="0" x2="50%" y2={pullTop} stroke={t.edge.stroke} strokeWidth={t.edge.width} strokeLinecap="round" />
        </svg>
      </motion.div>

      {/* Right half */}
      <motion.div style={{ x: rightX, ...shadow }} className="absolute inset-0">
        <motion.div style={{ clipPath: rightClip, ...t.panel }} className="absolute inset-0">
          {t.right}
          <motion.div
            style={{ opacity: textOpacity, x: rightDrift }}
            className={`absolute inset-y-0 ${t.gapR} flex flex-col justify-center items-start text-left pointer-events-none pr-4`}
          >
            <motion.div {...enter(0.4)} className="flex flex-col items-start">
              <div aria-hidden="true" className={`${name} ${t.name}`}>Goud</div>
              <p className={`mt-3 text-xs sm:text-base ${t.sub}`}>&amp; Full-Stack Developer</p>
              <p className={`mt-10 sm:mt-14 flex items-center gap-1.5 ${hintText} ${t.hint}`}>
                or scroll
                <motion.span animate={{ y: [0, 5, 0] }} transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}>
                  <ChevronDown size={14} />
                </motion.span>
              </p>
            </motion.div>
          </motion.div>
        </motion.div>
        <svg className="absolute inset-0 w-full h-full pointer-events-none" style={glow}>
          <motion.line x1={`${50 + GAP}%`} y1="0" x2="50%" y2={pullTop} stroke={t.edge.stroke} strokeWidth={t.edge.width} strokeLinecap="round" />
        </svg>
      </motion.div>

      {/* Handle */}
      <motion.div style={{ top: pullTop, x: '-50%', y: t.handleY ?? '-50%' }} className="absolute left-1/2 z-10">
        <div
          role="button"
          tabIndex={0}
          aria-label="Zipper handle. Drag down, or press Enter to open."
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          style={{ touchAction: 'none' }}
          className="p-4 cursor-grab active:cursor-grabbing outline-none rounded-full"
        >
          {t.handle}
        </div>
      </motion.div>

      <button
        onClick={finish}
        className={`absolute bottom-5 right-5 sm:bottom-6 sm:right-6 z-10 p-2 text-xs uppercase tracking-widest transition-colors ${t.corner}`}
      >
        Skip
      </button>
    </motion.div>
  )
}

export default ZipperIntro
