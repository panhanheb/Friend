// Add fictional members to the LOCAL database so there is someone to find.
// They all share one password, so this script must never write to the live site.
import { execFileSync } from 'node:child_process'
import { pbkdf2Sync, randomBytes } from 'node:crypto'
import { mkdirSync, writeFileSync } from 'node:fs'

const PASSWORD = 'pally-demo'
const people = [
  ['lina', 'Lina Sok', 'Phnom Penh', ['Coffee', 'Photography', 'Reading'], 'I spend Saturdays walking old streets with a film camera, then sorting the photos over an iced latte.'],
  ['rithy', 'Rithy Kim', 'Phnom Penh', ['Coffee', 'Music', 'Gaming'], 'Home barista and bedroom guitarist. I will happily lose to you at any co-op game.'],
  ['malin', 'Malin Pich', 'Siem Reap', ['Art', 'Yoga', 'Photography'], 'Watercolour painter who likes quiet mornings. Looking for people to sketch the temples with.'],
  ['dara', 'Dara Chan', 'Siem Reap', ['Hiking', 'Photography', 'Travel'], 'Always planning the next trail. Phnom Kulen is my reset button.'],
  ['sophea', 'Sophea Nuon', 'Battambang', ['Art', 'Film', 'Cooking'], 'I run a tiny film night with friends. Snacks are taken as seriously as the movies.'],
  ['visal', 'Visal Heng', 'Phnom Penh', ['Football', 'Gaming', 'Music'], 'Five-a-side every Wednesday. We are always one player short, so consider this an invitation.'],
  ['bopha', 'Bopha Ly', 'Kampot', ['Cooking', 'Reading', 'Yoga'], 'Pepper goes in everything I cook. Currently learning my grandmother’s recipes, one at a time.'],
  ['kosal', 'Kosal Meas', 'Kampot', ['Coffee', 'Hiking', 'Travel'], 'Moved to the river for the slower pace. I know every viewpoint on Bokor by now.'],
  ['sreyneang', 'Srey Neang Tep', 'Phnom Penh', ['Film', 'Music', 'Art'], 'Collector of old Khmer rock records and film posters. I make very specific playlists.'],
  ['piseth', 'Piseth Ouk', 'Sihanoukville', ['Football', 'Travel', 'Cooking'], 'Beach football, island hopping, grilled squid. Best enjoyed in that order.'],
  ['channary', 'Channary Keo', 'Battambang', ['Reading', 'Gaming', 'Coffee'], 'Mystery novels by day, puzzle games by night. I will guess the ending and be wrong.'],
  ['veasna', 'Veasna Prak', 'Siem Reap', ['Music', 'Hiking', 'Film'], 'I record sounds on hikes and turn them into songs. Birds get a writing credit.'],
]
const salt = randomBytes(16)
const hash = `${salt.toString('hex')}:${pbkdf2Sync(PASSWORD, salt, 100_000, 32, 'sha256').toString('hex')}`
const quote = text => `'${text.replaceAll('\'', '\'\'')}'`
const now = Date.now()
const lines = people.flatMap(([id, name, city, interests, bio]) => [
  `INSERT OR IGNORE INTO users (id, name, bio, city, interests, photo, password_hash, created_at) VALUES (${[id, name, bio, city, JSON.stringify(interests), `/portraits/${id}.svg`, hash].map(quote).join(', ')}, ${now});`,
  `INSERT OR IGNORE INTO contacts (kind, value, user_id, verified_at) VALUES ('email', '${id}@pally.test', '${id}', ${now});`,
])
mkdirSync('.wrangler', { recursive: true })
writeFileSync('.wrangler/seed.sql', lines.join('\n'))
const extra = process.argv.slice(2).filter(arg => arg !== '--remote')
execFileSync(process.execPath, ['node_modules/wrangler/bin/wrangler.js', 'd1', 'execute', 'DB', '--local', '-c', 'wrangler.jsonc', '--file', '.wrangler/seed.sql', '--yes', ...extra], { stdio: ['ignore', 'ignore', 'inherit'] })
console.log(`Added ${people.length} fictional members. Log in as lina@pally.test or dara@pally.test with the password "${PASSWORD}".`)
