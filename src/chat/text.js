// Text clean-up shared by the knowledge base and the search, so both sides always match

const REWRITES = [
  [/['’]s\b/g, ''],
  [/['’]/g, ''],
  [/c\+\+/g, 'cplusplus'],
  [/\bc#/g, 'csharp'],
  [/\.net\b/g, ' dotnet'],
  [/\b(node|chart|react|next|vue|express)\.js\b/g, '$1js'],
  [/\b(full|front|back)[\s-]?(stack|end)\b/g, '$1$2'],
  [/\bopen[\s-]source\b/g, 'opensource'],
  [/\bb\.?\s?tech\b/g, 'btech'],
  [/[^a-z0-9]+/g, ' '],
]

export const normalize = (text) =>
  REWRITES.reduce((t, [from, to]) => t.replace(from, to), text.toLowerCase()).trim()

// Light stemming: "hiring", "hired" and "hire" all become "hir"
export const stem = (word) => {
  let w = word
  if (w.length > 4 && w.endsWith('ies')) w = `${w.slice(0, -3)}y`
  else if (w.length > 5 && w.endsWith('ing')) w = w.slice(0, -3)
  else if (w.length > 4 && w.endsWith('ed')) w = w.slice(0, -2)
  else if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) w = w.slice(0, -1)
  return w.length > 3 && w.endsWith('e') ? w.slice(0, -1) : w
}

const STOP_WORDS = new Set(`a about all also am an and any anything are as ask at be been best briefly but by can could currently data describe detail details did do does doing done download
each ever every explain few find for from full get give goud had has have having he hello help her here hers hey hi him himself his how i if in info information into is it its
just kind know known knows latest like link links list little lot many may me more most much my name need no not now of ok on one or other our out over please really recent say she should show
so some something such tell than that the their them themselves then there these they thing things think thinks this those to too top up us use used uses using varun varuns
very want was we were what whats when where which while why will with would year years yes yet you your yours yourself`.split(/\s+/))

export const contentWords = (text) => normalize(text).split(' ').filter(w => w && !STOP_WORDS.has(w))
