/** Words that attackers try first, also with numbers or symbols around them. */
const COMMON = new Set(('password passwords passw0rd p@ssw0rd p@ssword pass qwerty qwertyuiop qwer asdf asdfgh asdfghjkl zxcvbnm qazwsx qazwsxedc 1q2w3e4r 1q2w3e4r5t q1w2e3r4 1qaz2wsx zaq12wsx '
  + 'abc abcd abcde abcdef iloveyou loveyou love welcome admin administrator root letmein login hello sunshine princess football baseball basketball superman batman spiderman pokemon naruto '
  + 'monkey dragon master michael jennifer jordan shadow killer ninja computer internet samsung iphone google facebook starwars whatever trustno freedom flower chocolate secret changeme default '
  + 'test tester testing guest user pally friend friends cambodia phnompenh siemreap khmer angkor angkorwat').split(' '))
const RUNS = ['01234567890123456789', 'abcdefghijklmnopqrstuvwxyz', 'qwertyuiopasdfghjklzxcvbnm']

export function isCommonPassword(password: string, contact = '') {
  const text = password.toLowerCase()
  if (new Set(text).size < 4) return true // 11111111, 12121212
  if (/^\d{1,11}$/.test(text)) return true // dates and phone numbers
  if (RUNS.some(run => run.includes(text) || [...run].reverse().join('').includes(text))) return true
  if (contact && [contact, contact.split('@')[0]].includes(text)) return true
  return COMMON.has(text) || COMMON.has(text.replace(/^[^a-z]+|[^a-z]+$/g, ''))
}
