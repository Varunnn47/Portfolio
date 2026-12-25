import { achievements, education, experience, profile, projects, skillGroups } from '../Data/portfolioData'
import { normalize } from './text'

// Everything the chatbot can say. It is built from portfolioData.js, so editing that file updates the answers.
//
// Entry shape: { id, kind, text, bullets?, links?, more?, ... }
//   kind 'entity': a named thing (project, job, certificate, technology), matched by `aliases`
//   kind 'topic':  a subject (education, contact, ...), matched by `keywords`
//     `generic` topics give way when the question names an entity ("projects with Python" is about Python)
//     `sub` topics give way to any other topic

const link = (label, href) => ({ label, href })
const list = (items) => items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`

// Other ways people type a name. The name itself always works.
const PROJECT_ALIASES = {
  SnipX: ['snip x', 'video editor', 'video editing'],
  'AI Research Paper Summarizer': ['research paper summarizer', 'paper summarizer', 'research paper', 'summarizer', 'summariser'],
  LearnQuest: ['learn quest', 'fmh learnquest', 'future makers hub'],
  OptiCrop: ['opti crop', 'crop recommendation', 'crop'],
  'RegulaNet-AI': ['regulanet', 'regula net', 'compliance'],
  InterveuX: ['interviewx', 'interview x', 'interview prep', 'interview preparation'],
  'Optima-AI': ['optima', 'dual llm'],
}

const TECH_ALIASES = {
  'Machine Learning': ['ml'],
  'Deep Learning': ['dl', 'neural network', 'neural networks'],
  NLP: ['natural language processing'],
  'AI Agents': ['ai agent', 'agents', 'agent', 'agentic', 'multi agent', 'multi agent ai'],
  'Model APIs': ['model api'],
  'Azure AI Foundry': ['azure ai'],
  FAISS: ['vector search', 'semantic search'],
  'Sentence Transformers': ['embeddings'],
  JavaScript: ['js'],
  TypeScript: ['ts'],
  HTML5: ['html'],
  CSS3: ['css'],
  React: ['reactjs'],
  'Node.js': ['node'],
  'Tailwind CSS': ['tailwind'],
  'REST APIs': ['rest api'],
  MongoDB: ['mongo'],
  ServiceNow: ['service now', 'itsm'],
  'SAP ABAP Cloud': ['sap', 'abap'],
  'Groq AI': ['groq'],
  LLMs: ['llm', 'large language model', 'large language models', 'generative ai', 'genai', 'llama'],
}

// Too loose to prove a project used the technology, but fine in a question
const QUESTION_ONLY_ALIASES = { 'REST APIs': ['apis', 'api'] }

const namesFor = (name, aliases = {}) => [name, ...(aliases[name] ?? [])].map(normalize)

const mentions = (names, text) => {
  const haystack = ` ${normalize(text)} `
  return names.some(name => haystack.includes(` ${name} `))
}

const projectText = (p) => [p.title, p.description, p.details, ...p.tags].filter(Boolean).join(' . ')
const jobText = (j) => [j.description, ...j.achievements].join(' . ')

const projectEntries = projects.map(p => {
  const shared = {
    bullets: [`Built with ${list(p.tags)}`],
    links: [
      link('View on GitHub', p.github),
      ...(p.demo ? [link('Live demo', p.demo)] : []),
      ...(p.website ? [link('Website', p.website)] : []),
      ...(p.download ? [link('Download for Windows', p.download)] : []),
    ],
  }
  return {
    id: `project-${p.id}`,
    kind: 'entity',
    aliases: namesFor(p.title, PROJECT_ALIASES),
    search: projectText(p),
    text: `${p.title}: ${p.description}`,
    ...shared,
    more: { text: p.details ?? p.description, ...shared },
  }
})

const jobEntries = experience.map(j => ({
  id: `job-${j.id}`,
  kind: 'entity',
  aliases: [j.company, j.company.replace(/\(.*\)/, ''), j.company.split(' ')[0]].map(normalize),
  search: `${j.company} ${j.role} ${jobText(j)}`,
  text: `${j.role} at ${j.company}, ${j.startDate} – ${j.endDate} (${j.employmentType.toLowerCase()}, ${j.location.toLowerCase()}). ${j.description}`,
  bullets: j.achievements,
  links: [link('See experience', '#experience')],
}))

const certEntries = achievements.map(c => ({
  id: `cert-${c.id}`,
  kind: 'entity',
  // The short code in brackets, e.g. "CAD"
  aliases: [c.title, c.title.match(/\((\w+)\)$/)?.[1]].filter(Boolean).map(normalize),
  search: `${c.title} ${c.skills.join(' ')}`,
  text: `${c.title}, issued by ${c.organization} on ${c.issueDate}. It covers ${list(c.skills)}.`,
  links: [
    ...(c.verifyUrl ? [link('Verify on Credly', c.verifyUrl)] : []),
    link('View certificate', c.driveUrl),
  ],
}))

// One entry per technology, listing where it was used
const allSkills = skillGroups.flatMap(g => g.skills.map(s => s.name))
const knownNames = new Set(allSkills.flatMap(name => namesFor(name, TECH_ALIASES)))
const extraTags = [...new Set(projects.flatMap(p => p.tags))].filter(tag => !knownNames.has(normalize(tag)))

// "GitHub" is left out: people asking about it want the profile link, which the github topic gives
const techEntries = [...allSkills, ...extraTags].filter(name => name !== 'GitHub').map(name => {
  const names = namesFor(name, TECH_ALIASES)
  const usedIn = projects.filter(p => mentions(names, projectText(p))).map(p => p.title)
  const jobs = experience.filter(j => mentions(names, jobText(j))).map(j => j.company)
  const certs = achievements.filter(c => mentions(names, `${c.title} . ${c.skills.join(' . ')}`)).map(c => c.title)
  return {
    id: `tech-${normalize(name)}`,
    kind: 'entity',
    aliases: [...names, ...(QUESTION_ONLY_ALIASES[name] ?? [])],
    search: '',
    text: allSkills.includes(name)
      ? `Varun's tech stack includes ${name}.`
      : `Varun has worked with ${name}.`,
    bullets: [
      ...(usedIn.length ? [`Projects: ${list(usedIn)}`] : []),
      ...(jobs.length ? [`Work: ${list(jobs)}`] : []),
      ...(certs.length ? [`Certifications: ${list(certs)}`] : []),
    ],
    links: [usedIn.length ? link('See projects', '#projects') : link('See tech stack', '#about')],
  }
})

const GROUP_KEYWORDS = {
  'AI & Machine Learning': ['ai', 'artificial', 'intelligence', 'model'],
  Languages: ['language', 'programming', 'coding', 'code'],
  'Full-Stack Development': ['fullstack', 'frontend', 'backend', 'web', 'mobile', 'app', 'development', 'developer'],
  Databases: ['database', 'db', 'sql', 'nosql'],
  'Tools & Platforms': ['tool', 'platform', 'cloud', 'devops'],
}

const groupEntries = skillGroups.map(g => ({
  id: `group-${normalize(g.title)}`,
  kind: 'topic',
  generic: true,
  sub: true,
  keywords: GROUP_KEYWORDS[g.title] ?? [g.title],
  text: `${g.title} in Varun's tech stack: ${list(g.skills.map(s => s.name))}.`,
  links: [link('See tech stack', '#about')],
}))

const currentJobs = experience.filter(j => j.endDate === 'Present')
const contactLinks = [link('Email', `mailto:${profile.email}`), link('LinkedIn', profile.linkedin), link('Contact form', '#contact')]
const resumeLink = link('Open resume', profile.resume)

const topicEntries = [
  {
    id: 'about',
    generic: true,
    keywords: ['who', 'introduce', 'introduction', 'intro', 'bio', 'background', 'summary', 'overview', 'profile', 'engineer', 'person'],
    text: "Varun Goud is an AI/ML engineer and full-stack developer who builds AI products end to end, from the model to the app people use.",
    bullets: [
      `Now: ${list(currentJobs.map(j => `${j.role} at ${j.company}`))}`,
      `Studying: ${education[0].degree}, graduating ${education[0].years.slice(-4)}`,
      `Certified: ${list([...new Set(achievements.map(c => c.organization))])}`,
    ],
    links: [link('About', '#about'), resumeLink],
  },
  {
    id: 'focus',
    keywords: ['goal', 'interest', 'interested', 'passion', 'passionate', 'future', 'plan', 'next', 'focus', 'vision', 'motivation', 'aim', 'dream'],
    text: 'Varun likes building AI products that work in the real world. The focus is AI agents, LLM applications and full-stack products, and the next step is going deeper into AI agents and intelligent systems.',
    links: [link('About', '#about')],
  },
  {
    id: 'education',
    keywords: ['education', 'educational', 'study', 'college', 'degree', 'university', 'graduate', 'graduation', 'btech', 'school', 'student', 'semester', 'cgpa', 'gpa', 'grade', 'mark', 'qualification', 'academic', 'branch'],
    text: "Varun's education:",
    bullets: education.map(e => `${e.degree}, ${e.school} (${e.years})`),
    links: [resumeLink],
  },
  {
    id: 'skills',
    generic: true,
    keywords: ['skill', 'skillset', 'stack', 'tech', 'technology', 'technical', 'framework', 'library', 'expertise', 'strength', 'proficient'],
    text: "Varun's tech stack:",
    bullets: skillGroups.map(g => `${g.title}: ${g.skills.map(s => s.name).join(', ')}`),
    links: [link('See tech stack', '#about')],
  },
  {
    id: 'experience',
    generic: true,
    keywords: ['experience', 'work', 'job', 'company', 'intern', 'internship', 'career', 'role', 'employment', 'employer', 'position', 'responsibility', 'startup', 'current'],
    text: "Varun's work experience:",
    bullets: experience.map(j => `${j.role}, ${j.company} (${j.startDate} – ${j.endDate}): ${j.description}`),
    links: [link('See experience', '#experience'), resumeLink],
  },
  {
    id: 'projects',
    generic: true,
    keywords: ['project', 'demo', 'product', 'application', 'built', 'build', 'made', 'create'],
    text: `Varun's portfolio features ${projects.length} projects. Ask me about any of them:`,
    bullets: projects.map(p => `${p.title} (${p.tags.slice(0, 3).join(', ')})`),
    links: [link('See projects', '#projects'), link('GitHub', profile.github)],
  },
  {
    id: 'certifications',
    generic: true,
    keywords: ['certification', 'certificate', 'certified', 'cert', 'credential', 'badge', 'achievement', 'award', 'accomplishment'],
    text: `Varun holds ${achievements.length} industry certifications:`,
    bullets: achievements.map(c => `${c.title}, ${c.issueDate}`),
    links: [link('See certifications', '#achievements')],
  },
  {
    id: 'contact',
    keywords: ['contact', 'email', 'mail', 'reach', 'message', 'connect', 'phone', 'mobile number', 'number', 'call', 'linkedin', 'touch', 'talk', 'social'],
    text: `The best way to reach Varun is email: ${profile.email}. LinkedIn and the contact form on this page work too.`,
    links: contactLinks,
  },
  {
    id: 'hire',
    keywords: ['hire', 'available', 'availability', 'freelance', 'opportunity', 'collaborate', 'collaboration', 'recruit', 'recruiter', 'candidate', 'join', 'opening', 'looking'],
    text: 'Varun would love to hear about roles, projects and collaborations. A few reasons to get in touch:',
    bullets: [
      `Working now as ${list(currentJobs.map(j => `${j.role} at ${j.company}`))}`,
      `${projects.length} featured AI and full-stack projects`,
      `${achievements.length} certifications from ${list([...new Set(achievements.map(c => c.organization))])}`,
    ],
    links: [...contactLinks, resumeLink],
  },
  {
    id: 'resume',
    keywords: ['resume', 'cv', 'pdf'],
    text: "Here is Varun's resume.",
    links: [resumeLink],
  },
  {
    id: 'github',
    generic: true,
    keywords: ['github', 'contribution', 'opensource', 'repo', 'repository', 'source', 'commit'],
    text: "Varun's code is on GitHub, and this page shows a chart of contributions by year.",
    links: [link('GitHub profile', profile.github), link('See contributions', '#contributions')],
  },
  {
    id: 'location',
    keywords: ['location', 'located', 'based', 'live', 'city', 'country', 'remote', 'relocate'],
    text: `Varun's college is in Kurnool, India, and the current roles at ${list(currentJobs.map(j => j.company))} are remote.`,
    links: [link('See experience', '#experience')],
  },
  {
    id: 'site',
    keywords: ['website', 'site', 'portfolio', 'webpage'],
    text: 'This portfolio is built with React, Vite, Tailwind CSS and Framer Motion, and is hosted on GitHub Pages.',
    links: [link('GitHub', profile.github)],
  },
].map(entry => ({ kind: 'topic', ...entry }))

export const entries = [...projectEntries, ...jobEntries, ...certEntries, ...techEntries, ...topicEntries, ...groupEntries]

export const SUGGESTIONS = ['Who is Varun?', 'What projects has Varun built?', 'Where does Varun work?', 'How can I contact Varun?']

export const replies = {
  greeting: { text: "Hi! I answer questions about Varun: projects, experience, skills, education and certifications. What would you like to know?", suggest: true },
  thanks: { text: "You're welcome! Ask me anything else about Varun." },
  bye: { text: 'Thanks for stopping by!', links: contactLinks },
  assistant: { text: "I'm a small assistant for this portfolio. I search what Varun has published here and reply only from that, so I can't answer about anything else.", suggest: true },
  help: { text: 'You can ask me about Varun, for example:', suggest: true },
  fallback: { text: "I couldn't find that in Varun's portfolio, and I only answer questions about Varun. You can email Varun directly, or try one of these:", links: contactLinks.slice(0, 1), suggest: true },
}
