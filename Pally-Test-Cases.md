# Pally test cases

There are two sets. The automated tests check the server’s rules. The manual cases check what a person sees on screen.

## Run the automated tests

```sh
npm test
```

This builds the app and runs 52 tests against a temporary database, which is deleted afterwards. It never touches the live site or your local data. A ✔ means the test passed, and a ✖ is followed by what went wrong.

| IDs | What they cover | File |
| --- | --- | --- |
| AC-01 to AC-22 | Sign-up, login, contacts, passwords, devices, and limits | `tests/accounts.test.mjs` |
| PR-01 to PR-03 | Profile details, profile photo, and private information | `tests/accounts.test.mjs` |
| FR-01 to FR-14 | Search, friend requests, messages, blocking, reports, and limits | `tests/friends.test.mjs` |
| PO-01 to PO-13 | Posts, audiences, comments, reactions, reach, and limits | `tests/posts.test.mjs` |

## Manual test cases

Start the site with `npm run dev`. Use two browsers, or one normal and one private window: one person is **Lina** and the other is **Dara**. Do the cases in order, because later ones use the accounts and posts from earlier ones. Write **Pass** or **Fail** in the last column.

### Accounts

| ID | Steps | Expected result | Result |
| --- | --- | --- | --- |
| M-01 | As Lina, open **Create account**, choose **Email**, enter a new email and a password, then select **Create account**. | No code is asked for. The profile setup page opens. | |
| M-02 | Enter a display name, city, and two interests, then save. | Discover opens. | |
| M-03 | As Dara, create an account with **Phone** and finish the profile. | No code is asked for. Discover opens. | |
| M-04 | In a third window, sign up with Lina’s email. | “That email already has an account.” No account is opened. | |
| M-05 | As Lina, open **Settings → Log out**, then open `/friends`. | The Log in page opens. After logging in, Friends opens. | |
| M-06 | Log out and log in with a wrong password. | “That login and password don’t match.” | |
| M-07 | As Lina, open **Settings**, add a phone number, and enter your password. | “Phone number updated” appears, with no code. Logging in with the phone opens the same account. | |
| M-08 | Log out, choose **Forgot password**, and enter Lina’s email. | A code appears on screen in test mode. It lets you set a new password. | |

### Friends and messages

| ID | Steps | Expected result | Result |
| --- | --- | --- | --- |
| M-09 | As Lina, search for Dara in **Discover** and select **Add friend**. | The button changes to **Requested**. Dara appears under **Friends → Sent**. | |
| M-10 | As Dara, open **Friends → Requests** and accept. | Both people appear in each other’s friends. | |
| M-11 | As Lina, send Dara a message while Dara has the chat open. | Dara sees it within a few seconds, without reloading. | |
| M-12 | As Lina, turn off the internet, send a message, then reconnect and retry. | “Not sent” appears first. After the retry, the message appears once. | |

For M-12, use the browser’s developer tools (**Network → Offline**), because the site runs on your own PC.

### Posts

| ID | Steps | Expected result | Result |
| --- | --- | --- | --- |
| M-13 | As Lina, select **Create post**, choose a picture, add a caption, keep **Friends**, and publish. | A preview shows before publishing. The post then appears on Lina’s profile and in Dara’s Home. | |
| M-14 | Try to post a file that isn’t a picture. | A message says the file can’t be opened. Nothing is published. | |
| M-15 | Go offline, publish a post, then reconnect and select **Retry**. | The draft is kept, and exactly one post is made. | |
| M-16 | As Dara, select **Like**, then hover over it and choose **Love**. | Only **Love** is counted. | |
| M-17 | As Dara, comment on the post. As Lina, reply. | The reply sits under the comment, and Dara’s bell shows it. | |
| M-18 | As Dara, view the post twice. As Lina, open **View insights**. | One person reached. | |
| M-27 | On a computer, as Dara, select **Share** under Lina’s post, then open the link in a private window. Do the same on a phone. | The computer says the link is copied and that only friends can open it. The private window asks for a login. The phone opens its share sheet. | |
| M-19 | As Dara, use **Save post** in the post’s menu and keep the post’s link. As Lina, change it to **Only me**. | Dara no longer sees it in Home or Saved. The link says “This post is unavailable”. | |

### Profile, privacy, and screens

| ID | Steps | Expected result | Result |
| --- | --- | --- | --- |
| M-20 | As Lina, change your profile photo and bio. | After reloading, Dara sees both changes. | |
| M-21 | Edit your profile, then select **Cancel**. | Nothing changes. | |
| M-22 | As Dara, block Lina, then unblock her in **Settings**. | While blocked, neither can find the other. After unblocking, they are no longer friends. | |
| M-23 | Open each page at phone width (375 px). | The menu is at the bottom, and no page scrolls sideways. | |
| M-25 | Log in as Lina in two browsers. In one, open **Settings → Security** and change the password. | That browser stays logged in. The other one is logged out. | |
| M-26 | Sign up with the password `123456789`. | “That password is too easy to guess.” No account is opened. | |
| M-24 | Move through Discover using only the **Tab** and **Enter** keys. | You can always see which item is selected, and every button works. | |

### On a real phone

Use the live site for these. Sending messages and publishing posts need its secure (https) address.

| ID | Steps | Expected result | Result |
| --- | --- | --- | --- |
| P-01 | Open a conversation and tap the message box. | The chat fills the screen, and the box stays just above the keyboard. | |
| P-02 | Send a message, then tap the back arrow. | The message appears, then the list of conversations and the bottom menu return. | |
| P-03 | Tap the bell. | Notifications slide up from the bottom and can be closed. | |
| P-04 | Create a post with a photo from the phone. | The photo shows the right way up and fills the width of the screen. | |
| P-05 | Turn the phone sideways on Home, Discover, and Messages. | Everything can still be read and reached. | |
| P-06 | In the browser’s menu, choose **Add to Home Screen**, then open Pally from its icon. | It opens like an app, without the address bar. | |
| P-07 | Press and hold **Like** on a post, then choose a reaction. | Four reactions appear. The one you choose replaces **Like**. | |

### Live site, after each deploy

Use an email address and phone number that belong to you.

| ID | Steps | Expected result | Result |
| --- | --- | --- | --- |
| L-01 | Create an account and finish the profile. | It works without a code. | |
| L-02 | Publish a post with a picture, then reload. | The picture still shows. | |
| L-03 | Choose **Forgot password**. | Before Resend is set up, it says email codes aren’t set up. After, a code arrives by email. No code ever appears on screen. | |
| L-04 | Type the site’s address with `http://` at the start. | It changes to `https://`. | |
