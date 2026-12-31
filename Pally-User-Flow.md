# Pally user flow

**Proposed website experience** · [Current private demo](https://pally-find-friends.humblemound128.chatgpt.site)

A new member should be able to join with one contact method, find a friend, and share a photo with that friend. A returning member should land on their feed or the post they came to see.

The current demo uses fictional profiles and browser storage. Its sign-in screen controls access to the private demo. The Pally accounts, shared posts, comments, reactions, and reach described below are proposed features.

## 1. Register or log in

```mermaid
flowchart TD
    A["Welcome"] --> B{"New member?"}
    B -->|Yes| C["Create account"]
    B -->|No| D["Log in"]
    C --> E{"Choose a contact method"}
    E -->|Email| F["Verify email code"]
    E -->|Phone| G["Verify SMS code"]
    F --> H["Set up profile"]
    G --> H
    H --> I["Discover people"]
    D --> J["Enter email or phone and password"]
    J -->|Success| K["Open feed or requested post"]
    J -->|Forgot password| L["Verify contact and reset password"]
    L --> D
```

| Screen | Member action | What happens next |
| --- | --- | --- |
| Create account | Choose email or phone, enter the address or number, and create a password. | Send a one-time code to the chosen contact. Include a country code selector for phone numbers. |
| Verify contact | Enter the code. | On success, continue to profile setup. For an expired code, offer **Resend code**. For a typo, offer **Change email** or **Change number**. |
| Set up profile | Enter a display name. Optionally add a photo, bio, city, and interests. | Save the profile and open Discover. Allow the member to skip optional fields. |
| Log in | Enter a verified email or phone number and password. | Open the requested page if the member still has access. Otherwise, open Home. |
| Recover account | Choose **Forgot password**, verify a linked contact, and set a new password. | Return to Log in. |

**One account, two possible sign-in methods.** Registration needs only one verified contact. Members can add and verify the other later in **Settings → Account**. Both should open the same profile, posts, and friendships. Keep login details private.

## 2. Navigate the website

Use **Home**, **Discover**, **Friends**, **Messages**, and **Profile** as the main destinations. Put these in the desktop header and mobile bottom bar. Keep the bell visible in the header. Move the existing **Saved** shortcut into Profile.

| Destination | Main actions |
| --- | --- |
| Home | Browse recent posts from friends and yourself, create a photo post, comment, react, and save posts. |
| Discover | Search by name, city, or interests. Open a profile, bookmark it, or send a friend request. |
| Friends | View friends, review requests, and cancel pending invitations. |
| Messages | Open a conversation with a friend, write a message, and retry a failed send. |
| Profile | View your posts, edit your photo and information, open Saved, or go to Settings. |
| Notifications | Open a friend request, comment, reply, or reaction at its source. |

When Home has no posts, show **Find friends** and **Create your first post**. A member with no friends can still publish to **Only me** or **All members**.

## 3. Find and connect with a friend

1. Lina opens **Discover**, chooses **Photography** and **Phnom Penh**, and opens a matching profile.
2. She selects **Add friend**. The button changes to **Requested**, and the request appears under **Friends → Sent**.
3. The recipient opens **Friends → Requests** and chooses **Accept** or **Decline**. Lina can cancel while the request is pending.
4. Acceptance places both people in **My friends**. They can now message each other and see each other’s friends-only posts.
5. Declining or canceling clears the pending request. Saving a profile never creates a friendship.

## 4. Publish a picture

```mermaid
flowchart TD
    A["Home or Profile"] --> B["Create post"]
    B --> C["Choose a picture"]
    C --> D["Preview and add caption"]
    D --> E{"Choose audience"}
    E -->|Friends| F["Publish"]
    E -->|All members| F
    E -->|Only me| F
    F --> G{"Upload successful?"}
    G -->|Yes| H["Show published post"]
    G -->|No| I["Keep draft and show error"]
    I -->|Retry| F
    I -->|Replace photo| C
```

- **Before publishing** — Preview the picture, replace it if needed, and add an optional caption and image description. Show the audience beside **Publish**. Default to **Friends**.
- **During upload** — Show progress and prevent a second submission. If the connection drops, preserve the draft and offer **Retry**.
- **After publishing** — Show the post on the author’s profile and in eligible feeds. The post menu lets the author edit the caption or audience and confirm deletion.

| Audience | Who can view the post and its comments |
| --- | --- |
| Friends | The author and current friends |
| All members | Signed-in members who have access to the author’s content |
| Only me | The author |

Apply the same visibility rules to the feed, profiles, saved items, notification links, and direct links. When access changes, show **This post is unavailable** to anyone who loses access.

## 5. Comment, react, and check reach

| Action | Flow | Expected result |
| --- | --- | --- |
| Comment | Open a post → **Comment** → write a message → **Send**. | Display the comment and update its count. Keep unsent text if saving fails. |
| Reply | Select **Reply** beneath a comment → enter text → **Send**. | Group the reply under its parent and notify the person being answered. |
| Manage a comment | Open the menu on your comment → **Edit** or **Delete**. | Save the edit or confirm deletion. Reject blank comments. |
| React | Select **Like**, **Love**, **Haha**, or **Wow**. | Allow one reaction per member per post. Choosing another replaces it. Selecting the same one removes it. |
| Check reach | Open your post → **View insights**. | Display the number of distinct other member accounts that have viewed this post. Keep the aggregate visible to the author only. |

**Example** — Dara opens Lina’s picture three times and Srey opens it once. That gives Lina **4 views** and **2 people reached**. If Dara changes Like to Love, the post still has **1 reaction**. Comments and reactions do not increase reach on their own.

For this proposal, count a view when the picture loads and appears on screen in the feed or post detail. Count each eligible account once toward lifetime reach, even across devices. Exclude the author’s own views.

## 6. Update a profile

- **Change picture** — Open **Profile → Edit profile → Change photo**. Choose an image, crop it, preview the circular avatar, and select **Save**. Refresh the avatar on posts, comments, friend cards, and chats. Keep the previous photo if uploading fails.
- **Update information** — Edit the display name, bio, city, or interests. Select **Save changes** to update the profile and interest matches. **Cancel** discards the edits.
- **Change email or phone** — Open **Settings → Account**, confirm identity, enter the new contact, and verify it. Keep the previous contact active until the replacement succeeds.
- **Manage privacy** — Choose who can send requests, set the default post audience, and review blocked members. Provide **Block** and **Report** from a profile and **Report** from a post or comment.
- **Log out** — Open **Settings → Log out**. Return to the welcome screen. Opening a protected link should require sign-in again.

## 7. Test the complete journey

Use two test accounts, Lina and Dara, in separate browsers.

- [ ] Lina registers by email and Dara registers by phone. Both can log out and sign in again.
- [ ] Lina links a verified phone number. Either verified contact opens her existing account.
- [ ] Dara accepts Lina’s request. Both see the friendship and can exchange messages.
- [ ] Lina publishes a friends-only picture. Dara can see it, comment, and change his reaction.
- [ ] Dara views the same picture twice. Lina sees one person reached.
- [ ] Lina updates her avatar and bio. Dara sees the changes after reloading.
- [ ] Lina changes the picture to **Only me**. Dara loses access through his feed, saved items, and previous notification link.
- [ ] A failed upload preserves the draft. Retrying creates exactly one post.
