import { motion } from 'framer-motion'
import { fadeIn, underlineDraw } from '../utils/motionVariants'

// Must be rendered inside a motion parent that drives "hidden" / "visible"
const SectionHeading = ({ children, subtitle, className = 'mb-8 md:mb-10' }) => (
  <motion.div variants={fadeIn} className={`text-center px-4 ${className}`}>
    <h2 className="font-heading font-bold text-3xl md:text-4xl text-gray-900 dark:text-white tracking-tight">
      {children}
    </h2>
    <motion.span
      variants={underlineDraw}
      aria-hidden="true"
      className="block h-1 w-16 mx-auto mt-3 rounded-full origin-center bg-gray-900 dark:bg-white"
    />
    {subtitle && (
      <p className="mt-4 text-base md:text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto font-light">
        {subtitle}
      </p>
    )}
  </motion.div>
)

export default SectionHeading
