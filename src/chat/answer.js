import { entries, replies } from './knowledge'
import { contentWords, normalize, stem } from './text'

// Retrieval for the chatbot. It runs in the browser and only returns entries from knowledge.js,
// so it cannot make anything up. Order: small talk, named things, topics, then full-text search (BM25).

const MAX_ENTRIES = 3
const MIN_COVERAGE = 0.5 // more than this share of the question's words must match

const byId = new Map(entries.map(e => [e.id, e]))
const entities = entries.filter(e => e.kind === 'entity')
const topics = entries.filter(e => e.kind === 'topic').map(e => ({ ...e, stems: new Set(e.keywords.map(stem)) }))

// Longest first, so "azure ai foundry" wins over "azure"
const aliases = entities
  .flatMap(e => [...new Set(e.aliases)].map(alias => ({ alias, id: e.id })))
  .sort((a, b) => b.alias.length - a.alias.length)

// ---- Full-text index ----
const docs = entries.filter(e => e.search !== '').map(e => {
  const words = contentWords(e.search ?? [e.text, ...(e.bullets ?? [])].join(' ')).map(stem)
  const counts = new Map()
  words.forEach(w => counts.set(w, (counts.get(w) ?? 0) + 1))
  return { id: e.id, counts, length: words.length }
})
const averageLength = docs.reduce((sum, d) => sum + d.length, 0) / docs.length
const idf = (word) => {
  const n = docs.filter(d => d.counts.has(word)).length
  return Math.log(1 + (docs.length - n + 0.5) / (n + 0.5))
}
const bm25 = (doc, words) => words.reduce((sum, w) => {
  const tf = doc.counts.get(w) ?? 0
  return sum + idf(w) * (tf * 2.2) / (tf + 1.2 * (0.25 + 0.75 * doc.length / averageLength))
}, 0)

// ---- Typo tolerance ----
const spellings = [...new Set([
  ...aliases.flatMap(a => a.alias.split(' ')),
  ...topics.flatMap(t => t.keywords),
])].filter(w => w.length >= 5)
const vocabulary = new Set([...spellings.map(stem), ...docs.flatMap(d => [...d.counts.keys()])])

const editDistance = (a, b) => {
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const row = [i]
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    }
    prev = row
  }
  return prev[b.length]
}

const fixTypo = (word) => {
  if (word.length < 5 || vocabulary.has(stem(word))) return word
  const allowed = word.length >= 8 ? 2 : 1
  return spellings.find(s => s.slice(0, 2) === word.slice(0, 2) && editDistance(s, word) <= allowed) ?? word
}

// ---- Matching ----
const SMALL_TALK = [
  ['greeting', /^(hi+|hello|hey+|hai|yo|namaste|good (morning|afternoon|evening))( there| varun| bot)?$|^how are you/],
  ['thanks', /^(ok |okay )?(thanks|thank you|thx|ty|great|nice|cool|awesome)\b/],
  ['bye', /^(bye|goodbye|see you|good night)\b/],
  ['assistant', /^(who|what) are you$|\bare you (an? )?(ai|bot|robot|human|real|varun|llm|chatgpt|gpt)\b|\bhow do you work\b|\b(this|the|your) (chat ?bot|bot|assistant)\b|\bwho (made|built|created) you\b/],
  ['help', /^(help|what can (i ask|you do)|what do you know)\b/],
]

const ABOUT_VARUN = /\b(varun|varuns|he|him|his|she|her|they|them|their|you|your|yourself|himself|herself|themselves)\b/
const REFERS_BACK = /\b(it|its|that|this|more|same)\b/

const findEntities = (query) => {
  let rest = ` ${query} `
  const ids = []
  for (const { alias, id } of aliases) {
    const at = rest.indexOf(` ${alias} `)
    if (at === -1) continue
    rest = `${rest.slice(0, at)} | ${rest.slice(at + alias.length + 2)}`
    if (!ids.includes(id)) ids.push(id)
  }
  // Back to the order they appear in the question
  const position = (id) => Math.min(...byId.get(id).aliases.map(a => ` ${query} `.indexOf(` ${a} `)).filter(i => i >= 0))
  return ids.sort((a, b) => position(a) - position(b)).map(id => byId.get(id))
}

const findTopics = (words) => {
  const found = topics
    .map(topic => ({ topic, hits: words.filter(w => topic.stems.has(w)) }))
    .filter(t => t.hits.length > 0)
    .sort((a, b) => b.hits.length - a.hits.length)
  return found.some(t => !t.topic.sub) ? found.filter(t => !t.topic.sub) : found.slice(0, 1)
}

const toBlock = ({ text, bullets = [], links = [] }) => ({ text, bullets, links })
const found = (list, lastId = null) => ({ blocks: list.map(toBlock), suggest: false, lastId })
const reply = (name) => ({ blocks: [toBlock(replies[name])], suggest: Boolean(replies[name].suggest), lastId: null })

/**
 * Answers one question. `lastId` is the entry the previous answer was about, so "tell me more" works.
 * Returns { blocks: [{ text, bullets, links }], suggest, lastId }.
 */
export const answer = (question, lastId = null) => {
  const query = normalize(question).split(' ').map(fixTypo).join(' ')
  const smallTalk = SMALL_TALK.find(([, pattern]) => pattern.test(query))
  if (smallTalk) return reply(smallTalk[0])

  const words = [...new Set(contentWords(query).map(stem))]
  const named = findEntities(query)
  const matched = findTopics(words)
  const covered = words.filter(w => topics.some(t => t.stems.has(w)))

  if (named.length > 0) {
    const extra = matched.filter(t => !t.topic.generic).map(t => t.topic)
    return found([...named, ...extra].slice(0, MAX_ENTRIES), named[0].id)
  }

  // "Tell me more", "what stack does it use?"
  const last = byId.get(lastId)
  const specific = matched.some(t => !t.topic.generic)
  if (last && REFERS_BACK.test(query) && !specific && words.length - covered.length <= 1) {
    return found([last.more ?? last], last.id)
  }

  if (words.length === 0) return ABOUT_VARUN.test(query) ? found([byId.get('about')]) : reply('help')

  // Without a reference to Varun every word has to match, so "who built ChatGPT" is not answered
  const aboutVarun = ABOUT_VARUN.test(query)
  if (aboutVarun ? covered.length / words.length > MIN_COVERAGE : covered.length === words.length) {
    // Keep a topic only if it explains a word the earlier ones didn't
    const explained = new Set()
    const picked = matched.filter(({ hits }) => {
      const adds = hits.some(w => !explained.has(w))
      hits.forEach(w => explained.add(w))
      return adds
    })
    return found(picked.slice(0, MAX_ENTRIES).map(t => t.topic))
  }

  // "Has he built a dashboard?" is a search for "dashboard"
  const genericStems = matched.filter(t => t.topic.generic).flatMap(t => t.hits)
  const terms = words.filter(w => !genericStems.includes(w))
  const [best] = docs
    .map(doc => ({ doc, score: bm25(doc, terms), hits: terms.filter(w => doc.counts.has(w)) }))
    .sort((a, b) => b.score - a.score)
  // One matching word is thin evidence ("how is the weather"), unless the question is about Varun or the work
  const inScope = aboutVarun || matched.some(t => ['projects', 'experience'].includes(t.topic.id))
  const enough = best.hits.length / terms.length > MIN_COVERAGE && (best.hits.length > 1 || inScope)
  return enough ? found([byId.get(best.doc.id)], best.doc.id) : reply('fallback')
}
