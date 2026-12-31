export const AUDIENCE_INFO: Record<Audience, { label: string, icon: ControlIcon, text: string }> = {
  friends: { label: 'Friends', icon: 'users', text: 'You and your current friends' },
  all: { label: 'All members', icon: 'globe', text: 'Any signed-in member, except people you’ve blocked' },
  me: { label: 'Only me', icon: 'lock', text: 'Nobody else can see it' },
}
export const REACTION_INFO: Record<Reaction, { label: string, emoji: string }> = {
  like: { label: 'Like', emoji: '👍' },
  love: { label: 'Love', emoji: '❤️' },
  haha: { label: 'Haha', emoji: '😂' },
  wow: { label: 'Wow', emoji: '😮' },
}
export const POLICY_INFO: Record<RequestPolicy, string> = { everyone: 'All members', mutual: 'Friends of friends', nobody: 'Nobody' }
/** Dialling codes offered at sign-up. Cambodia first. */
export const COUNTRIES = [
  ['855', 'Cambodia'], ['61', 'Australia'], ['86', 'China'], ['33', 'France'], ['49', 'Germany'], ['91', 'India'], ['62', 'Indonesia'], ['81', 'Japan'],
  ['82', 'South Korea'], ['856', 'Laos'], ['60', 'Malaysia'], ['95', 'Myanmar'], ['64', 'New Zealand'], ['63', 'Philippines'], ['65', 'Singapore'],
  ['66', 'Thailand'], ['44', 'United Kingdom'], ['1', 'United States or Canada'], ['84', 'Vietnam'],
] as const

const QUESTIONS: Record<Interest, string> = {
  Coffee: 'Where do you get your favourite coffee?',
  Photography: 'What do you like taking photos of most?',
  Music: 'Which song have you had on repeat lately?',
  Hiking: 'Which trail would you recommend for a first hike?',
  Cooking: 'What dish are you proudest of?',
  Reading: 'What are you reading at the moment?',
  Gaming: 'Which game should I try first?',
  Art: 'What are you working on right now?',
  Football: 'Which team have you followed the longest?',
  Travel: 'Where would you go back to tomorrow?',
  Film: 'What film would you pick for a movie night?',
  Yoga: 'How did you get started with yoga?',
}
export const openersFor = (person: Person) => person.interests.slice(0, 2).map(i => QUESTIONS[i])
/** The server's own explanation, or a plain one when it couldn't be reached. */
export function errorText(error: unknown) {
  const { data, statusCode } = (error ?? {}) as { data?: { message?: string }, statusCode?: number }
  if (statusCode && statusCode < 500 && data?.message) return data.message
  if ([502, 503].includes(statusCode ?? 0) && data?.message) return data.message
  return statusCode ? 'Something went wrong. Try again.' : 'We couldn’t reach Pally. Check your connection, then try again.'
}
export const PASSWORD_HINT = 'At least 8 characters. Easy ones like 123456789 are refused.'
