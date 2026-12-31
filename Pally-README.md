# Pally — Find your people

[Open the original private demo](https://pally-find-friends.humblemound128.chatgpt.site)

Pally is a responsive website for finding friends through shared interests and sharing photos with them. Members sign up with an email address or phone number, send friend requests, message friends, and publish picture posts. The full experience is described in [Pally-User-Flow.md](Pally-User-Flow.md).

The linked demo is the earlier version, which kept everything in one browser. This project stores accounts, posts, and messages in a database, so members on different devices see each other.

## Try it in one minute

1. Run `npm install`, copy `.dev.vars.example` to `.dev.vars`, then run `npm run db:seed` and `npm run dev`.
2. Log in as `lina@pally.test` with the password `pally-demo`. In a private window, log in as `dara@pally.test` with the same password.
3. As Lina, open **Discover**, find Dara, and select **Add friend**. As Dara, accept under **Friends → Requests**.
4. As Lina, select **Create post**, choose a picture, and publish it. As Dara, react and comment from **Home**.
5. As Lina, open the post’s menu and select **View insights** to see how many people it reached.

You can also select **Create account**. It only needs an email or phone number and a password, and nothing is sent to check them. **Forgot password** does use a one-time code. In test mode that code appears on screen.

## Pages and controls

| Page | What you can do |
| --- | --- |
| Home | Browse posts from you and your friends. React, comment, reply, share, and save. |
| Discover | Search by name, city, or interest. Filter by city, interests, or who is online, and sort the results. |
| Friends | Review friends, incoming requests, and sent requests. |
| Messages | Talk with friends and retry a message that failed to send. |
| Profile | See your posts, edit your photo and details, and open Saved or Settings. |
| Settings | Add or change your email and phone, choose who can send requests, set the default audience, change your password, log out other devices, manage blocked members, and log out. |

The bell shows requests, comments, replies, and reactions.

## Design reference

The colours and style follow [ui.nhebpanha.cyou](https://ui.nhebpanha.cyou/): a near-black page `#0B0B10`, dark cards with warm brown lines `#332B24`, gold `#E8B684` for links and the current page, white main buttons, and the DM Sans font. The layout, and picture posts in particular, follow Facebook’s, with Pally’s own name, logo, and artwork. A dark street map of central Phnom Penh (© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)) is the cover on profiles and sits behind the welcome page. A green dot marks members active in the last five minutes.

- Home has shortcuts on the left, the feed in the middle, and friend requests and contacts on the right.
- Hover over **Like**, or press and hold it on a phone, to choose another reaction. Reactions keep their Facebook colours.
- Each post has **Like**, **Comment**, and **Share**. Share copies the post’s link, or opens the phone’s share sheet. The link follows the post’s audience, so it never shows a picture to anyone who couldn’t already see it. **Save post** is in the post’s menu.
- The picture at the top right opens Profile, Saved, Settings, and Log out.

| Viewport width | People columns | Home columns | Navigation |
| --- | --- | --- | --- |
| 1081 px and above | 4 | Shortcuts, feed, contacts | Header |
| 881–1080 px | 3 | Feed, contacts | Header |
| 786–880 px | 3 | Feed | Header |
| 721–785 px | 2 | Feed | Header |
| 556–720 px | 2 | Feed | Bottom bar |
| 555 px and below | 1 | Feed | Bottom bar |

At 720 px and below, an open conversation fills the screen, and dialogs slide up from the bottom. Members can add Pally to their home screen from the browser’s menu.

## Run the website locally

Pally is a Nuxt 4 and Vue 3 app written in TypeScript. It needs Node.js 22.22.3 or later in the 22 series, 24.15 or later in the 24 series, or 26 and up. Run these commands from the project root.

```sh
npm install
cp .dev.vars.example .dev.vars
npm run db:seed
npm run dev
```

Open [Pally on localhost](http://localhost:3000/).

| Command | What it does |
| --- | --- |
| `npm run dev` | Update the local database, then start the development server |
| `npm run db:seed` | Add 12 fictional members to the local database |
| `npm run build` | Build for production into `.output/` |
| `npm run preview` | Serve the production build in the local Cloudflare runtime (run the build first) |
| `npm run deploy` | Build, update the live database, and publish. See **Put it online** |
| `npm run typecheck` | Check types in the Vue and TypeScript files |
| `npm test` | Build, then run the automated tests. See [Pally-Test-Cases.md](Pally-Test-Cases.md) |

| Source path | Contents |
| --- | --- |
| `app/pages/` | Every page, one file per address |
| `app/components/` | Post and profile cards, chat, comments, forms, and dialogs |
| `app/composables/` | Signed-in member, search, post drafts, dialogs, and focus |
| `app/assets/css/main.css` | All styles, with the colours at the top |
| `app/assets/fonts/` | DM Sans and its licence |
| `public/` | Logo, map, portraits, and hero illustration |
| `shared/utils/pally.ts` | Lists and types used by both the pages and the server |
| `server/api/` | Accounts, people, posts, comments, messages, and pictures |
| `server/utils/social.ts` | The rules for who can see whom, and which posts |
| `migrations/` | Database tables |
| `tests/` | Automated tests |

## Put it online

Pally runs on Cloudflare Workers, with a D1 database for accounts and Workers KV for pictures. The Worker and database are both named `friend`, and the picture storage is `friend-photos`. All three already exist. On the free plan, KV holds 1 GB and accepts 1,000 new pictures a day.

Do this once:

1. Run `npx wrangler login`.
2. In the Worker’s build settings, set the deploy command to `npm run release`. It updates the database before publishing.
3. To let members reset a forgotten password by email, create a free [Resend](https://resend.com) account and add the domain `pally.nhebpanha.cyou`. Copy the DNS records it shows into Cloudflare, and wait until Resend says the domain is verified. Then create an API key with sending access and run `npx wrangler secret put RESEND_API_KEY`. To send from another address, change `EMAIL_FROM` in `wrangler.jsonc`. The free plan sends up to 100 emails a day.
4. To let them reset it by phone, open a Twilio account, then run `npx wrangler secret put` for `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, and `TWILIO_FROM`.

Each push to `main` then builds and publishes the site. To publish from your PC instead, run `npm run deploy`. Sign-up and login work without steps 3 and 4, but Forgot password doesn’t. Never set `DEMO_CODES` on the live site, because it shows codes to whoever asks.

## Reusable website prompt

This prompt describes the original single-browser version.

> Build a responsive friendship website called Pally. Open on Discover with the headline “Find your people,” an illustration of three friends taking a selfie, a search field, and a city picker. Use fictional profiles from Cambodian cities. Show a portrait, name, location, interest badges, bookmark, Add friend button, and chat icon on each card.
>
> Let visitors filter by shared interests, view profiles, save people, manage incoming and outgoing requests, and start conversations with editable suggested questions. Use a four-column desktop grid, a single column on phones, and a bottom navigation bar on small screens. Include keyboard navigation, accessible button labels, reduced motion, and a clear action when search returns no matches.
>
> Keep the prototype local to the browser. Label demo conversations clearly and provide a reset control with confirmation. Verify that bookmarks, requests, and messages survive a reload.

## Security

- Passwords are stored as salted hashes. Common ones, such as `123456789`, are refused.
- Login, sign-up, codes, posts, photos, messages, comments, reactions, and friend requests all have limits. Change the ones for members in `server/utils/pace.ts`.
- Changing or resetting a password logs out other devices. A reset also removes any contact that was never confirmed with a code.
- The live site moves visitors to https. Pages can only run Pally’s own scripts, so a tool from another site, such as an analytics script, must first be allowed in `server/plugins/csp.ts`.

## Before inviting real users

Blocking, reporting, and audience controls are built in. Reports are only saved in the `reports` table, so plan who will read and act on them. There is no moderator page yet. Email addresses and phone numbers aren’t checked at sign-up, so someone can register with one that isn’t theirs. Add a privacy policy and a way for members to delete their account.
