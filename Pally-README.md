# Pally — Find your people

[Open the private demo](https://pally-find-friends.humblemound128.chatgpt.site)

Pally is a responsive website for finding friends through shared interests. Start with a city or a hobby, open someone’s profile, and use a conversation starter to break the ice.

**This is an interactive prototype.** The profiles are fictional. Pally keeps requests, saved profiles, and chat history in your browser. Messages never reach another person. Sign in to ChatGPT with an account that has access to open the hosted demo.

## Try it in one minute

1. Open **Discover** and choose **Coffee** and **Phnom Penh**. With the original sample data, you’ll see Lina Sok and Rithy Kim.
2. Open **Lina Sok** to read her bio. Select the bookmark and choose **Add friend**.
3. Check **Friends → Sent** for the pending request. Select **Requested** to cancel it.
4. Open **Saved**, select Lina’s chat icon, and choose her suggested question. Edit the draft, then press **Send** to add it to the local conversation.
5. Open **Friends → Requests** and accept Malin Pich’s request. She’ll move to **My friends**.

To start over, select **Reset demo** in the footer and confirm. This clears your local changes and restores the sample conversations, friends, and requests.

## Pages and controls

| Page | What you can do |
| --- | --- |
| Discover | Search by name, city, or interest. Filter by location, online status, or any of the selected interests. Sort by recommendation, shared interests, online status, or name. |
| Friends | Review friends and sent requests, accept or decline incoming requests, and remove a friend. |
| Messages | Start a conversation, edit a suggested opener, or return to an existing thread. |
| Saved | Revisit bookmarked profiles or remove a bookmark. |

Select your avatar to edit your display name, home city, and interests. The bell shows incoming requests and unread messages.

## Design reference

Pally uses DM Sans on near-black surfaces with warm brown borders, matching [ui.nhebpanha.cyou](https://ui.nhebpanha.cyou/). Off-white `#F4F4F8` marks primary actions, and copper `#E8B684` marks the selected page and active filters. A gold street map of central Phnom Penh (© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)) sits behind the hero, profile cards, and profile dialog. A green dot indicates a simulated online status.

| Viewport width | Profile columns | Navigation |
| --- | --- | --- |
| 1081 px and above | 4 | Header |
| 786–1080 px | 3 | Header |
| 721–785 px | 2 | Header |
| 556–720 px | 2 | Bottom bar |
| 555 px and below | 1 | Bottom bar |

## Run the website locally

Pally is a Nuxt 4 and Vue 3 app written in TypeScript. It needs Node.js 22.22.3 or later in the 22 series, 24.15 or later in the 24 series, or 26 and up. Run these commands from the project root.

```sh
npm install
npm run dev
```

Open [Pally on localhost](http://localhost:3000/).

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server with hot reload |
| `npm run build` | Build for production into `.output/` |
| `npm run preview` | Serve the production build locally |
| `npm run typecheck` | Check types in the Vue and TypeScript files |

| Source path | Contents |
| --- | --- |
| `app/pages/` | Discover, Friends, Messages, and Saved routes |
| `app/layouts/default.vue` | Header, footer, dialog, and toast around every page |
| `app/components/` | Profile cards, chat, buttons, and dialogs |
| `app/composables/` | Demo data and local storage, search and filters, dialogs, and focus |
| `app/utils/people.ts` | Fictional profiles and cities |
| `app/utils/icons.ts` | SVG controls and interest illustrations |
| `app/assets/` | Styles, DM Sans, and the font license |
| `public/` | Logo, portraits, and hero illustration |

## Reusable website prompt

> Build a responsive friendship website called Pally. Open on Discover with the headline “Find your people,” an illustration of three friends taking a selfie, a search field, and a city picker. Use fictional profiles from Cambodian cities. Show a portrait, name, location, interest badges, bookmark, Add friend button, and chat icon on each card.
>
> Let visitors filter by shared interests, view profiles, save people, manage incoming and outgoing requests, and start conversations with editable suggested questions. Use a four-column desktop grid, a single column on phones, and a bottom navigation bar on small screens. Include keyboard navigation, accessible button labels, reduced motion, and a clear action when search returns no matches.
>
> Keep the prototype local to the browser. Label demo conversations clearly and provide a reset control with confirmation. Verify that bookmarks, requests, and messages survive a reload.

## Before inviting real users

A shared version would need user accounts, a database for friendships and messages, and a delivery service for chat. Add profile visibility controls, blocking, reporting, and moderation before opening discovery to the public.
