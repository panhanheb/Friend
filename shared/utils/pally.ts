/** Lists and types used by both the pages and the server. */
export const CITIES = ['Phnom Penh', 'Siem Reap', 'Battambang', 'Kampot', 'Sihanoukville'] as const
export type City = typeof CITIES[number]
export const INTERESTS = ['Coffee', 'Photography', 'Music', 'Hiking', 'Cooking', 'Reading', 'Gaming', 'Art', 'Football', 'Travel', 'Film', 'Yoga'] as const
export type Interest = typeof INTERESTS[number]
export const REACTIONS = ['like', 'love', 'haha', 'wow'] as const
export type Reaction = typeof REACTIONS[number]
export const AUDIENCES = ['friends', 'all', 'me'] as const
export type Audience = typeof AUDIENCES[number]
export const REQUEST_POLICIES = ['everyone', 'mutual', 'nobody'] as const
export type RequestPolicy = typeof REQUEST_POLICIES[number]
export const REPORT_REASONS = ['Spam or scam', 'Harassment or bullying', 'Nudity or sexual content', 'Violence or threats', 'Pretending to be someone else', 'Something else'] as const
export const SORTS = ['recommended', 'shared', 'online', 'name'] as const
export type Sort = typeof SORTS[number]

export type ContactKind = 'email' | 'phone'
export type LinkKind = 'friend' | 'sent' | 'incoming'
export const PERSON_ACTIONS = ['request', 'cancel', 'accept', 'decline', 'remove', 'save', 'unsave', 'block', 'unblock'] as const
export type PersonAction = typeof PERSON_ACTIONS[number]

export interface Person {
  id: string
  name: string
  bio: string
  city: City | ''
  interests: Interest[]
  photo: string | null
  online: boolean
  link: LinkKind | null
  saved: boolean
  /** Whether their privacy setting lets you send a request. */
  canRequest: boolean
}
export interface Me {
  id: string
  name: string
  bio: string
  city: City | ''
  interests: Interest[]
  photo: string | null
  requestPolicy: RequestPolicy
  defaultAudience: Audience
  contacts: { kind: ContactKind, value: string }[]
}
export interface Mini { id: string, name: string, photo: string | null }
export interface Post {
  id: string
  author: Mini
  width: number
  height: number
  caption: string
  alt: string
  audience: Audience
  at: number
  edited: boolean
  comments: number
  reactions: Record<Reaction, number>
  mine: Reaction | null
  saved: boolean
}
export interface PostComment { id: string, author: Mini, parent: string | null, text: string, at: number, edited: boolean, deleted: boolean }
export interface Message { id: string, mine: boolean, text: string, at: number }
export interface ChatSummary { person: Person, last: Message, unread: number }
export interface Notice { id: number, actor: Mini, kind: 'request' | 'accepted' | 'comment' | 'reply' | 'reaction', post: string | null, at: number, read: boolean }
export interface Overview { requests: number, unread: number, notices: number }
/** `demoCode` is only filled in test mode. */
export interface CodeSent { id: string, demoCode?: string }
export const CODE_COOLDOWN = 30
