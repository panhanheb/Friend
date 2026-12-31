import type { Interest } from './icons'

export const CITIES = ['Phnom Penh', 'Siem Reap', 'Battambang', 'Kampot', 'Sihanoukville'] as const
export type City = typeof CITIES[number]

export interface Person {
  id: string
  name: string
  firstName: string
  city: City
  /** Simulated: nobody is really online. */
  online: boolean
  interests: Interest[]
  bio: string
  openers: string[]
}

/** Every profile is fictional. */
export const PEOPLE: Person[] = [
  {
    id: 'lina',
    name: 'Lina Sok',
    firstName: 'Lina',
    city: 'Phnom Penh',
    online: true,
    interests: ['Coffee', 'Photography', 'Reading'],
    bio: 'I spend Saturdays walking old streets with a film camera, then sorting the photos over an iced latte.',
    openers: [
      'Which café in Phnom Penh has the best light for photos?',
      'What are you reading at the moment?',
    ],
  },
  {
    id: 'rithy',
    name: 'Rithy Kim',
    firstName: 'Rithy',
    city: 'Phnom Penh',
    online: false,
    interests: ['Coffee', 'Music', 'Gaming'],
    bio: 'Home barista and bedroom guitarist. I will happily lose to you at any co-op game.',
    openers: [
      'What do you put on while you make your morning coffee?',
      'Which co-op game should I try first?',
    ],
  },
  {
    id: 'malin',
    name: 'Malin Pich',
    firstName: 'Malin',
    city: 'Siem Reap',
    online: true,
    interests: ['Art', 'Yoga', 'Photography'],
    bio: 'Watercolour painter who likes quiet mornings. Looking for people to sketch the temples with.',
    openers: [
      'Where is your favourite place to sketch in Siem Reap?',
      'How did you get started with watercolour?',
    ],
  },
  {
    id: 'dara',
    name: 'Dara Chan',
    firstName: 'Dara',
    city: 'Siem Reap',
    online: true,
    interests: ['Hiking', 'Photography', 'Travel'],
    bio: 'Always planning the next trail. Phnom Kulen is my reset button.',
    openers: [
      'Which trail would you recommend for a first hike?',
      'What is always in your backpack?',
    ],
  },
  {
    id: 'sophea',
    name: 'Sophea Nuon',
    firstName: 'Sophea',
    city: 'Battambang',
    online: false,
    interests: ['Art', 'Film', 'Cooking'],
    bio: 'I run a tiny film night with friends. Snacks are taken as seriously as the movies.',
    openers: [
      'What film would you pick for the next movie night?',
      'What is the perfect movie snack?',
    ],
  },
  {
    id: 'visal',
    name: 'Visal Heng',
    firstName: 'Visal',
    city: 'Phnom Penh',
    online: true,
    interests: ['Football', 'Gaming', 'Music'],
    bio: 'Five-a-side every Wednesday. We are always one player short, so consider this an invitation.',
    openers: [
      'Is there still a spot in your Wednesday game?',
      'Which team have you followed the longest?',
    ],
  },
  {
    id: 'bopha',
    name: 'Bopha Ly',
    firstName: 'Bopha',
    city: 'Kampot',
    online: false,
    interests: ['Cooking', 'Reading', 'Yoga'],
    bio: 'Pepper goes in everything I cook. Currently learning my grandmother’s recipes, one at a time.',
    openers: [
      'Which of your grandmother’s recipes should I learn first?',
      'What dish needs more Kampot pepper?',
    ],
  },
  {
    id: 'kosal',
    name: 'Kosal Meas',
    firstName: 'Kosal',
    city: 'Kampot',
    online: true,
    interests: ['Coffee', 'Hiking', 'Travel'],
    bio: 'Moved to the river for the slower pace. I know every viewpoint on Bokor by now.',
    openers: [
      'Which Bokor viewpoint is worth waking up early for?',
      'What made you choose Kampot?',
    ],
  },
  {
    id: 'sreyneang',
    name: 'Srey Neang Tep',
    firstName: 'Srey Neang',
    city: 'Phnom Penh',
    online: true,
    interests: ['Film', 'Music', 'Art'],
    bio: 'Collector of old Khmer rock records and film posters. I make very specific playlists.',
    openers: [
      'Which Khmer rock song should everyone hear once?',
      'What is the most specific playlist you have made?',
    ],
  },
  {
    id: 'piseth',
    name: 'Piseth Ouk',
    firstName: 'Piseth',
    city: 'Sihanoukville',
    online: false,
    interests: ['Football', 'Travel', 'Cooking'],
    bio: 'Beach football, island hopping, grilled squid. Best enjoyed in that order.',
    openers: [
      'Which island would you go back to tomorrow?',
      'What is your trick for good grilled squid?',
    ],
  },
  {
    id: 'channary',
    name: 'Channary Keo',
    firstName: 'Channary',
    city: 'Battambang',
    online: true,
    interests: ['Reading', 'Gaming', 'Coffee'],
    bio: 'Mystery novels by day, puzzle games by night. I will guess the ending and be wrong.',
    openers: [
      'Which mystery fooled you completely?',
      'What puzzle game are you stuck on right now?',
    ],
  },
  {
    id: 'veasna',
    name: 'Veasna Prak',
    firstName: 'Veasna',
    city: 'Siem Reap',
    online: false,
    interests: ['Music', 'Hiking', 'Film'],
    bio: 'I record sounds on hikes and turn them into songs. Birds get a writing credit.',
    openers: [
      'What is the best sound you have recorded outdoors?',
      'Which film has your favourite soundtrack?',
    ],
  },
]

export const findPerson = (id: unknown) => PEOPLE.find(p => p.id === id)
