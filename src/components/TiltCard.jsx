import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion'

// Card that tilts toward the cursor and shows a soft spotlight under it. Mouse only.
const TiltCard = ({ children, className = '', max = 7, ...rest }) => {
  const reduce = useReducedMotion()
  const px = useMotionValue(0.5)
  const py = useMotionValue(0.5)
  const sx = useSpring(px, { stiffness: 200, damping: 20 })
  const sy = useSpring(py, { stiffness: 200, damping: 20 })

  const rotateY = useTransform(sx, [0, 1], [-max, max])
  const rotateX = useTransform(sy, [0, 1], [max, -max])
  const glowX = useTransform(sx, v => `${v * 100}%`)
  const glowY = useTransform(sy, v => `${v * 100}%`)
  const glow = useMotionTemplate`radial-gradient(320px circle at ${glowX} ${glowY}, rgba(99,102,241,0.14), transparent 70%)`

  const onMove = (e) => {
    if (reduce || e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    px.set((e.clientX - r.left) / r.width)
    py.set((e.clientY - r.top) / r.height)
  }
  const onLeave = () => { px.set(0.5); py.set(0.5) }

  return (
    <motion.div
      {...rest}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      style={reduce ? undefined : { rotateX, rotateY, transformPerspective: 900 }}
      className={`group relative ${className}`}
    >
      {!reduce && (
        <motion.div
          aria-hidden="true"
          style={{ background: glow }}
          className="absolute inset-0 rounded-[inherit] pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        />
      )}
      {children}
    </motion.div>
  )
}

export default TiltCard
