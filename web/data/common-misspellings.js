// Very short or very phonetic spellings where sound matching alone has too little to go on.
// These win over the word list, so rare words like "wen" or "wot" are still offered a fix.
// DRAFT: collected by hand; additions from teachers and dyslexic writers are welcome.
export const COMMON = Object.fromEntries(`
wud would|shud should|cud could|coud could|woud would|shoud should|wot what|wat what|wen when|wer were where|wher where|whare where
wich which|whith with|wiv with|wif with|nite night|rite right write|lite light|site|tonite tonight|sik sick|bak back|gud good|luv love
hav have|giv give|liv live|sum some|cum come|dun done|wun one won|tuk took|luk look|buk book|gon gone|thay they|thier their|ther there their
wos was|saw|sed said|sez says|cos because|coz because|cuz because|becos because|bcoz because|becoz because|thru through|tho though|enuff enough
skul school|scool school|skol school|freind friend|litle little|littel little|peple people|poeple people|mor more|befor before|afta after|allways always
alot a lot|plese please|pleas please|plz please|thnx thanks|thanx thanks|dis this|dat that|dem them|den then|frm from|abt about|hury hurry|cort caught court
brot brought|thot thought|bot bought|tort taught|fings things|fink think|nuffink nothing|somthing something|evry every|evrey every|ansa answer|anser answer
wimin women|childern children|chidren children|howse house|haus house|muther mother|bruther brother|sista sister|dauter daughter|larf laugh|laf laugh
`.trim().split(/\||\n/).map((x) => x.trim().split(' ')).filter((x) => x.length > 1)
  .map(([typed, ...right]) => [typed, typed === 'alot' ? ['a lot'] : right]));
