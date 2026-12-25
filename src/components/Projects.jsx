import { motion } from 'framer-motion'
import TiltCard from './TiltCard'
import SectionHeading from './SectionHeading'
import { Download, ExternalLink, Github } from 'lucide-react'
import { fadeIn, scaleUp, staggerContainer } from '../utils/motionVariants'
import { projects } from '../Data/portfolioData'

const Projects = () => {
  return (
    <section id="projects" className="section-padding bg-white dark:bg-dark-custom">
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        className="container-custom"
      >
        <SectionHeading subtitle="A selection of my recent AI and full-stack work." className="mb-12 md:mb-16">
          Featured Projects
        </SectionHeading>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {projects.map((project, i) => (
            <TiltCard
              key={project.id}
              variants={scaleUp}
              custom={i}
              className="bg-white dark:bg-dark-custom border border-gray-200 dark:border-gray-700 rounded-2xl p-6"
              whileHover={{
                scale: 1.03,
                y: -8,
                boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)"
              }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                  {project.title}
                </h3>
                <motion.a
                  href={project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-white transition-colors"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  aria-label={`${project.title} on GitHub`}
                >
                  <Github size={20} />
                </motion.a>
              </div>
              
              <p className="text-gray-600 dark:text-gray-300 mb-6 leading-relaxed">
                {project.description}
              </p>
              
              <div className="flex flex-wrap gap-2">
                {project.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1 bg-gray-100 dark:bg-dark-custom text-gray-700 dark:text-gray-400 rounded-full text-sm font-medium border dark:border-gray-600"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              {project.demo && (
                <a
                  href={project.demo}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${project.title} live demo`}
                  className="inline-flex items-center gap-2 mt-4 text-sm font-semibold text-gray-900 dark:text-white hover:underline"
                >
                  <ExternalLink size={16} />
                  Live Demo
                </a>
              )}

              {project.download && (
                <a
                  href={project.download}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Download ${project.title} for Windows`}
                  className="inline-flex items-center gap-2 mt-4 text-sm font-semibold text-gray-900 dark:text-white hover:underline"
                >
                  <Download size={16} />
                  Download for Windows
                </a>
              )}
            </TiltCard>
          ))}
        </div>
        
        <motion.div variants={fadeIn} className="text-center mt-12">
          <motion.a
            href="https://github.com/Varunnn47"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-3 px-6 py-3 bg-white dark:bg-dark-custom border border-gray-200 dark:border-gray-700 rounded-2xl text-gray-900 dark:text-white hover:bg-blue-100 dark:hover:bg-blue-800 hover:shadow-xl transition-all duration-300"
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.98 }}
          >
            <Github size={20} />
            View More Projects
          </motion.a>
        </motion.div>
      </motion.div>
    </section>
  )
}

export default Projects
