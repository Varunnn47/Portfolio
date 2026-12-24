import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion, useSpring } from 'framer-motion'
import { ArrowUp, X } from 'lucide-react'
import { answer } from '../chat/answer'
import { SUGGESTIONS } from '../chat/knowledge'

const REPLY_DELAY = 350

const WELCOME = {
  id: 0,
  from: 'bot',
  blocks: [{ text: "Hi! I'm Varun's portfolio assistant. Ask me about projects, experience, skills, education or certifications.", bullets: [], links: [] }],
  suggest: true,
}

// How far a pupil can move from the middle of its eye, in icon units
const LOOK_X = 2.8
const LOOK_Y = 4
// Where the eyes glance when the cursor is still, or on phones where there is none
const GLANCES = [[-1, -0.3], [0.9, -0.3], [0, 0], [-0.6, -0.8], [0.7, 0.6], [0, -0.9], [-0.8, 0.5]]
const IDLE_AFTER = 2000

// Two eyes that follow the cursor and blink. The round button around them is the face
const ChatIcon = ({ size = 32 }) => {
  const reduce = useReducedMotion()
  const svgRef = useRef(null)
  const x = useSpring(0, { stiffness: 260, damping: 22 })
  const y = useSpring(0, { stiffness: 260, damping: 22 })

  useEffect(() => {
    if (reduce) return
    let lastMove = 0
    let glance = 0
    const lookAtPointer = (e) => {
      lastMove = Date.now()
      const box = svgRef.current.getBoundingClientRect()
      const dx = e.clientX - (box.left + box.width / 2)
      const dy = e.clientY - (box.top + box.height / 2)
      // Full stretch once the pointer is 120px away, less when it is closer
      const reach = Math.max(120, Math.hypot(dx, dy))
      x.set((dx / reach) * LOOK_X)
      y.set((dy / reach) * LOOK_Y)
    }
    const lookAround = setInterval(() => {
      if (Date.now() - lastMove < IDLE_AFTER) return
      const [gx, gy] = GLANCES[glance++ % GLANCES.length]
      x.set(gx * LOOK_X)
      y.set(gy * LOOK_Y)
    }, 1400)
    window.addEventListener('pointermove', lookAtPointer)
    window.addEventListener('pointerdown', lookAtPointer)
    return () => {
      clearInterval(lookAround)
      window.removeEventListener('pointermove', lookAtPointer)
      window.removeEventListener('pointerdown', lookAtPointer)
    }
  }, [reduce, x, y])

  return (
    <svg ref={svgRef} width={size} height={size} viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
      <motion.g
        style={{ originX: '50%', originY: '50%' }}
        animate={{ scaleY: [1, 1, 0.1, 1] }}
        transition={{ duration: 4, times: [0, 0.94, 0.97, 1], repeat: Infinity }}
      >
        <ellipse cx="8.5" cy="16" rx="6" ry="7.5" />
        <ellipse cx="23.5" cy="16" rx="6" ry="7.5" />
        <motion.g data-pupils style={{ x, y }} className="fill-gray-900 dark:fill-white">
          <circle cx="8.5" cy="16" r="2.8" />
          <circle cx="23.5" cy="16" r="2.8" />
        </motion.g>
      </motion.g>
    </svg>
  )
}

const AnswerBlock = ({ block, onNavigate }) => (
  <div className="space-y-2">
    <p>{block.text}</p>
    {block.bullets.length > 0 && (
      <ul className="space-y-1.5">
        {block.bullets.map(item => (
          <li key={item} className="flex items-start gap-2">
            <span className="w-1 h-1 mt-2 rounded-full bg-gray-400 flex-shrink-0" />
            <span className="min-w-0">{item}</span>
          </li>
        ))}
      </ul>
    )}
    {block.links.length > 0 && (
      <div className="flex flex-wrap gap-x-4 gap-y-1 pt-0.5">
        {block.links.map(link => {
          const inPage = link.href.startsWith('#')
          const external = !inPage && !link.href.startsWith('mailto:')
          return (
            <a
              key={link.label}
              href={link.href}
              onClick={inPage ? onNavigate : undefined}
              {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              className="py-0.5 font-semibold text-gray-900 dark:text-white underline underline-offset-4 decoration-gray-300 dark:decoration-gray-600 hover:decoration-current transition-colors"
            >
              {link.label}
            </a>
          )
        })}
      </div>
    )}
  </div>
)

const ChatBot = () => {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([WELCOME])
  const [draft, setDraft] = useState('')
  const [thinking, setThinking] = useState(false)
  const lastId = useRef(null)
  const nextId = useRef(1)
  const timer = useRef(null)
  const logRef = useRef(null)
  const inputRef = useRef(null)
  const launcherRef = useRef(null)

  useEffect(() => () => clearTimeout(timer.current), [])

  // Bring the newest question to the top, so a long answer is read from its start
  useEffect(() => {
    const log = logRef.current
    const questions = log?.querySelectorAll('[data-from="user"]')
    if (questions?.length) log.scrollTo({ top: questions[questions.length - 1].offsetTop - 12, behavior: 'smooth' })
  }, [messages, open])

  useEffect(() => {
    if (!open) return
    // On touch screens this would pop the keyboard up over the chat
    if (window.matchMedia('(hover: hover)').matches) inputRef.current?.focus()
    const onKeyDown = (e) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      launcherRef.current?.focus()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open])

  const send = (question) => {
    const text = question.trim()
    if (!text || thinking) return
    setMessages(prev => [...prev, { id: nextId.current++, from: 'user', text }])
    setDraft('')
    setThinking(true)
    timer.current = setTimeout(() => {
      const result = answer(text, lastId.current)
      lastId.current = result.lastId
      setMessages(prev => [...prev, { id: nextId.current++, from: 'bot', ...result }])
      setThinking(false)
    }, REPLY_DELAY)
  }

  // On phones the chat covers the page, so get out of the way when a link jumps to a section
  const handleNavigate = () => {
    if (window.matchMedia('(max-width: 639px)').matches) setOpen(false)
  }

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            id="chat-panel"
            role="dialog"
            aria-label="Chat about Varun"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="fixed z-[45] inset-x-3 bottom-32 min-[360px]:bottom-20 h-[min(34rem,calc(100dvh-9rem))] min-[360px]:h-[min(34rem,calc(100dvh-6rem))] sm:left-auto sm:right-6 sm:bottom-24 sm:w-96 sm:h-[min(36rem,calc(100dvh-7.5rem))] origin-bottom-right flex flex-col overflow-hidden rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-dark-custom shadow-2xl"
          >
            <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-200 dark:border-gray-700">
              <span className="flex items-center justify-center w-9 h-9 flex-shrink-0 rounded-full bg-gray-900 text-white dark:bg-white dark:text-gray-900"><ChatIcon size={22} /></span>
              <div className="min-w-0 flex-1">
                <h2 className="text-sm font-bold leading-tight text-gray-900 dark:text-white">Ask about Varun</h2>
                <p className="text-xs text-gray-500 dark:text-gray-400">Answers come only from this portfolio</p>
              </div>
              <button
                type="button"
                onClick={() => { setOpen(false); launcherRef.current?.focus() }}
                aria-label="Close chat"
                className="p-2 -mr-2 rounded-lg text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <div
              ref={logRef}
              role="log"
              aria-live="polite"
              tabIndex={0}
              aria-label="Conversation"
              className="relative flex-1 overflow-y-auto overscroll-contain px-4 py-4 space-y-4 text-sm leading-relaxed outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-gray-400"
            >
              {messages.map((message, i) => message.from === 'user' ? (
                <p
                  key={message.id}
                  data-from="user"
                  className="w-fit max-w-[85%] ml-auto px-3.5 py-2 rounded-2xl rounded-br-md break-words bg-gray-900 text-white dark:bg-white dark:text-gray-900"
                >
                  {message.text}
                </p>
              ) : (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-4 break-words text-gray-700 dark:text-gray-300"
                >
                  {message.blocks.map(block => <AnswerBlock key={block.text} block={block} onNavigate={handleNavigate} />)}
                  {message.suggest && i === messages.length - 1 && !thinking && (
                    <div className="flex flex-wrap gap-2">
                      {SUGGESTIONS.map(question => (
                        <button
                          key={question}
                          type="button"
                          onClick={() => send(question)}
                          className="px-3 py-1.5 rounded-xl text-left text-gray-900 dark:text-white border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                        >
                          {question}
                        </button>
                      ))}
                    </div>
                  )}
                </motion.div>
              ))}
              {thinking && <p className="text-gray-500 dark:text-gray-400 animate-pulse">Searching the portfolio…</p>}
            </div>

            <form
              onSubmit={(e) => { e.preventDefault(); send(draft) }}
              className="flex items-center gap-2 p-3 border-t border-gray-200 dark:border-gray-700"
            >
              {/* 16px text on phones stops iOS zooming in on focus */}
              <input
                ref={inputRef}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                maxLength={300}
                aria-label="Your question"
                placeholder="Ask a question"
                autoComplete="off"
                className="min-w-0 flex-1 px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-base sm:text-sm text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 outline-none focus:border-black dark:focus:border-white transition-colors"
              />
              <button
                type="submit"
                disabled={!draft.trim() || thinking}
                aria-label="Send question"
                className="flex items-center justify-center w-11 h-11 flex-shrink-0 rounded-xl bg-gray-900 text-white dark:bg-white dark:text-gray-900 disabled:opacity-40 transition-opacity"
              >
                <ArrowUp size={18} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        ref={launcherRef}
        type="button"
        onClick={() => setOpen(prev => !prev)}
        aria-label={open ? 'Close chat' : 'Ask about Varun'}
        aria-expanded={open}
        aria-controls={open ? 'chat-panel' : undefined}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.92 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        className="group fixed z-[45] right-3 bottom-[4.5rem] min-[360px]:bottom-3 sm:right-6 sm:bottom-6 flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-full shadow-lg bg-gray-900 text-white dark:bg-white dark:text-gray-900"
      >
        {open ? <X size={24} /> : <ChatIcon />}
        {!open && (
          <span className="hidden sm:block absolute right-full mr-3 px-2 py-1 rounded-md text-xs font-medium whitespace-nowrap pointer-events-none opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity bg-gray-900 dark:bg-white text-white dark:text-gray-900">
            Ask about Varun
          </span>
        )}
      </motion.button>
    </>
  )
}

export default ChatBot
