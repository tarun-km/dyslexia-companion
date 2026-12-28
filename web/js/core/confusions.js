// Real words used in the wrong place (their/there, form/from). A pair is flagged only when the words
// around it make the mistake likely, because constant false alarms make people stop writing.
// The rules are small and English-only. DRAFT: needs review by special educators.

const DET = 'a|an|the|my|your|his|her|its|our|their|this|that|some|any|no';
const PRON = 'i|you|we|they|he|she|it';
const NOUNISH = 'house|home|mother|father|mom|mum|dad|brother|sister|friend|friends|teacher|school|book|books|car|phone|name|names|family|class|parents|room|dog|bag|homework|work|son|daughter';

// [wrong word, right word, pattern for text before (ends at the word), pattern for text after (starts at the word)]
const RULES = [
  ['there', 'their', null, `(?:own|${NOUNISH})\\b`],
  ['their', 'there', null, '(?:is|are|was|were|will|has|have|should|must)\\b'],
  ['their', 'there', '(?:over|out|go|going|went|been|get|got|from)', '(?:$|[.,!?]|and\\b|to\\b|with\\b|today\\b|yesterday\\b|tomorrow\\b)'],
  ['there', "they're", null, '(?:going|coming|playing|not|very|happy|late|always|so)\\b'],
  ['your', "you're", null, '(?:going|coming|welcome|right|wrong|late|very|not|so|the best|a good|a great|my best)\\b'],
  ["you're", 'your', null, `(?:own|${NOUNISH})\\b`],
  ['form', 'from', '(?:come|comes|came|coming|get|got|away|far|back|made|different|message|letter|gift|call|home|am|are|is|notes|news|heard|learn|learnt|learned|copy|copied|borrow|borrowed)', `(?:${DET}|here|there|school|home|india|delhi|mumbai|chennai|pune|me|him|them|us|you)\\b`],
  ['from', 'form', '(?:fill|fill in|fill out|filled|application|admission|exam|sign|submit)(?: (?:the|this|a|an|my|your))?', '(?:$|[.,!?]|and\\b|before\\b|today\\b|by\\b)'],
  ['its', "it's", null, '(?:a|an|the|not|very|so|too|been|going|raining|my|your|ok|okay|good|bad|time|really)\\b'],
  ["it's", 'its', '(?:lost|wagged|wagging|on|in|with|of)', '(?:own|tail|name|colour|color|leg|head|mouth)\\b'],
  ['to', 'too', '(?:me|you)', '(?:$|[.!?])'],
  ['to', 'too', null, '(?:much|many|late|big|small|hard|hot|cold|fast|slow|difficult|easy|long|short|expensive|tired)\\b'],
  ['too', 'to', '(?:go|going|went|want|wants|wanted|need|needs|have|has|had|come|came|talk|talking|listen|like|love)', `(?:${DET}|school|be|go|do|see|play|eat|read|write|sleep|get|make|me|him|them|us|you)\\b`],
  ['then', 'than', '(?:more|less|better|worse|bigger|smaller|older|younger|taller|shorter|faster|slower|rather|other|higher|lower|easier|harder)', null],
  ['than', 'then', '(?:and|since|until|by|just|back)', null],
  ['loose', 'lose', '(?:to|will|not|dont|don\'t|might|can|could|would|may|always|never)', null],
  ['quiet', 'quite', null, '(?:a|an|good|bad|nice|hard|easy|difficult|big|small|often|well|happy|sad|tired)\\b'],
  ['quite', 'quiet', '(?:be|keep|stay|very|please)', '(?:$|[.,!?]|please\\b|in\\b)'],
  ['were', 'where', '(?:^|know|ask|see|tell me|[.!?])', '(?:is|are|do|did|does|have|has|will|can)\\b'],
  ['where', 'were', '(?:we|they|you|there|children|people|boys|girls|friends)', '(?!(?:is|are|do|did|does|have|has|will|can|the)\\b)\\w'],
  ['hear', 'here', '(?:come|came|over|right|from|sit|stay|live|lives|am|is|are)', null],
  ['here', 'hear', '(?:can|could|cannot|can\'t|cant|to|did|didn\'t|you|i)', '(?:you|me|him|her|them|the|a|that|it|from|about|music)\\b'],
  ['now', 'know', "(?:don't|dont|didn't|didnt|to|not|already|you|let me)", '(?:what|how|why|who|where|when|if|that|him|her|them|about|the)\\b'],
  ['no', 'know', "(?:i|you|we|they|don't|dont|didn't|to)", '(?:what|how|why|who|where|when|if|that|him|her|them)\\b'],
  ['know', 'now', '(?:right|until|till|by|from|just)', null],
  ['witch', 'which', null, '(?:is|are|one|was|were|book|school|way|day|class|of)\\b'],
  ['weather', 'whether', '(?:know|ask|wonder|decide|sure|see)', `(?:${PRON}|the|to)\\b`],
  ['whether', 'weather', '(?:the|bad|good|nice|cold|hot|rainy)', '(?:$|[.,!?]|is\\b|was\\b|today\\b)'],
  ['of', 'off', '(?:turn|turned|switch|switched|fell|take|took|get|got|day)', '(?:$|[.,!?]|the (?:light|lights|fan|tv|phone|bus|table)\\b|your\\b|my\\b)'],
  ['of', 'have', '(?:should|could|would|must|might)', null],
  ['brake', 'break', '(?:lunch|a|the|short|tea|take|will|to|not)', '(?:$|[.,!?]|it\\b|the (?!pedal)|for\\b|time\\b)'],
  ['peace', 'piece', '(?:a|one|two|this|that|small|big|every|last)', 'of (?!mind\\b)'],
  ['piece', 'peace', '(?:in|world|for|and|of|some)', '(?:$|[.,!?]|and\\b)'],
  ['by', 'buy', "(?:to|will|can|want to|need to|didn't|please)", `(?:${DET}|it|new|one|two|me|food|milk|books|things)\\b`],
  ['buy', 'by', '(?:made|written|done|given|sent|went|go|came|painted|sung)', null],
  ['write', 'right', '(?:turn|all|the|that\'s|you\'re|is|be|not|are)', '(?:$|[.,!?]|now\\b|answer\\b|way\\b|time\\b|side\\b|hand\\b|side\\b)'],
  ['right', 'write', '(?:to|can|can\'t|cannot|will|please|i|we)', '(?:a|an|the|it|my|your|his|her|this|about|to|in|down|letters|stories)\\b'],
  ['threw', 'through', '(?:go|going|went|walk|walked|passed|pass|came|look|looked)', null],
  ['through', 'threw', `(?:${PRON})`, '(?:the|a|it|his|her|my) ?(?:ball|stone|bag|away|paper|out)?'],
  ['whose', "who's", null, '(?:going|coming|there|that|this|the|been|a)\\b'],
  ['affect', 'effect', '(?:the|an|any|no|side|bad|good|big)', null],
  ['effect', 'affect', '(?:will|can|may|to|not|could|might|does)', '(?:the|my|your|his|her|our|their|me|you|us|them|people)\\b'],
  ['except', 'accept', '(?:to|please|will|cannot|can\'t|i|not)', '(?:my|your|the|this|his|her|it|our)\\b'],
  ['accept', 'except', '(?:everyone|everything|all|every day|everybody|nothing|anyone)', null],
  ['desert', 'dessert', '(?:for|sweet|favourite|favorite|eat|ate|some)', '(?:$|[.,!?]|and\\b|after\\b|is\\b)'],
  ['saw', 'was', `(?:it|there)`, '(?:a|an|the|very|not|so|raining|good|bad|my|too)\\b'],
  ['was', 'saw', '(?:i|we|he|she|they)', '(?:him|her|them|you|it)\\b'],
  ['angle', 'angel', '(?:an|my|little|beautiful|guardian|like an)', '(?:$|[.,!?]|with wings\\b|from\\b|in the sky\\b)'],
  ['advice', 'advise', '(?:i|we|to|please|would|will|can)', '(?:you|me|him|her|them|us)\\b'],
].map(([wrong, right, before, after]) => ({
  wrong, right,
  before: before && new RegExp(`(?:^|[\\s"'(])(?:${before})\\s*$`, 'i'),
  after: after && new RegExp(`^\\s*(?:${after})`, 'i'),
}));

const BY_WORD = new Map();
for (const r of RULES) BY_WORD.set(r.wrong, [...(BY_WORD.get(r.wrong) || []), r]);
export const CONFUSION_WORDS = [...new Set(RULES.flatMap((r) => [r.wrong, r.right]))].sort();

export function findConfusions(text) {
  const out = [];
  for (const m of text.matchAll(/[A-Za-z]+(?:['’][A-Za-z]+)?/g)) {
    const rules = BY_WORD.get(m[0].toLowerCase().replace('’', "'"));
    if (!rules) continue;
    const before = text.slice(Math.max(0, m.index - 40), m.index);
    const after = text.slice(m.index + m[0].length, m.index + m[0].length + 40);
    const hit = rules.find((r) => (!r.before || r.before.test(before)) && (!r.after || r.after.test(after)));
    if (!hit) continue;
    const right = /^[A-Z]/.test(m[0]) ? hit.right[0].toUpperCase() + hit.right.slice(1) : hit.right;
    out.push({ kind: 'confusion', start: m.index, end: m.index + m[0].length, word: m[0], suggestions: [right] });
  }
  return out;
}

/** Applies a chosen correction. */
export const applyFix = (text, issue, choice) => text.slice(0, issue.start) + choice + text.slice(issue.end);
