/* Pally: a browser-only prototype. Nothing in this file makes a network request. */
(function () {
  'use strict';

  const { icon, interest, interests: INTERESTS } = window.PallyIcons;
  const $ = (selector, root = document) => root.querySelector(selector);
  const STORE = 'pally-demo-v1';
  const CITIES = ['Phnom Penh', 'Siem Reap', 'Battambang', 'Kampot', 'Sihanoukville'];
  const PAGES = ['discover', 'friends', 'messages', 'saved'];

  /* ---------- Fictional profiles ---------- */
  const PEOPLE = [
    { id: 'lina', name: 'Lina Sok', city: 'Phnom Penh', online: true, interests: ['Coffee', 'Photography', 'Reading'],
      bio: 'I spend Saturdays walking old streets with a film camera, then sorting the photos over an iced latte.',
      openers: ['Which café in Phnom Penh has the best light for photos?', 'What are you reading at the moment?'] },
    { id: 'rithy', name: 'Rithy Kim', city: 'Phnom Penh', online: false, interests: ['Coffee', 'Music', 'Gaming'],
      bio: 'Home barista and bedroom guitarist. I will happily lose to you at any co-op game.',
      openers: ['What do you put on while you make your morning coffee?', 'Which co-op game should I try first?'] },
    { id: 'malin', name: 'Malin Pich', city: 'Siem Reap', online: true, interests: ['Art', 'Yoga', 'Photography'],
      bio: 'Watercolour painter who likes quiet mornings. Looking for people to sketch the temples with.',
      openers: ['Where is your favourite place to sketch in Siem Reap?', 'How did you get started with watercolour?'] },
    { id: 'dara', name: 'Dara Chan', city: 'Siem Reap', online: true, interests: ['Hiking', 'Photography', 'Travel'],
      bio: 'Always planning the next trail. Phnom Kulen is my reset button.',
      openers: ['Which trail would you recommend for a first hike?', 'What is always in your backpack?'] },
    { id: 'sophea', name: 'Sophea Nuon', city: 'Battambang', online: false, interests: ['Art', 'Film', 'Cooking'],
      bio: 'I run a tiny film night with friends. Snacks are taken as seriously as the movies.',
      openers: ['What film would you pick for the next movie night?', 'What is the perfect movie snack?'] },
    { id: 'visal', name: 'Visal Heng', city: 'Phnom Penh', online: true, interests: ['Football', 'Gaming', 'Music'],
      bio: 'Five-a-side every Wednesday. We are always one player short, so consider this an invitation.',
      openers: ['Is there still a spot in your Wednesday game?', 'Which team have you followed the longest?'] },
    { id: 'bopha', name: 'Bopha Ly', city: 'Kampot', online: false, interests: ['Cooking', 'Reading', 'Yoga'],
      bio: 'Pepper goes in everything I cook. Currently learning my grandmother’s recipes, one at a time.',
      openers: ['Which of your grandmother’s recipes should I learn first?', 'What dish needs more Kampot pepper?'] },
    { id: 'kosal', name: 'Kosal Meas', city: 'Kampot', online: true, interests: ['Coffee', 'Hiking', 'Travel'],
      bio: 'Moved to the river for the slower pace. I know every viewpoint on Bokor by now.',
      openers: ['Which Bokor viewpoint is worth waking up early for?', 'What made you choose Kampot?'] },
    { id: 'sreyneang', name: 'Srey Neang Tep', city: 'Phnom Penh', online: true, interests: ['Film', 'Music', 'Art'],
      bio: 'Collector of old Khmer rock records and film posters. I make very specific playlists.',
      openers: ['Which Khmer rock song should everyone hear once?', 'What is the most specific playlist you have made?'] },
    { id: 'piseth', name: 'Piseth Ouk', city: 'Sihanoukville', online: false, interests: ['Football', 'Travel', 'Cooking'],
      bio: 'Beach football, island hopping, grilled squid. Best enjoyed in that order.',
      openers: ['Which island would you go back to tomorrow?', 'What is your trick for good grilled squid?'] },
    { id: 'channary', name: 'Channary Keo', city: 'Battambang', online: true, interests: ['Reading', 'Gaming', 'Coffee'],
      bio: 'Mystery novels by day, puzzle games by night. I will guess the ending and be wrong.',
      openers: ['Which mystery fooled you completely?', 'What puzzle game are you stuck on right now?'] },
    { id: 'veasna', name: 'Veasna Prak', city: 'Siem Reap', online: false, interests: ['Music', 'Hiking', 'Film'],
      bio: 'I record sounds on hikes and turn them into songs. Birds get a writing credit.',
      openers: ['What is the best sound you have recorded outdoors?', 'Which film has your favourite soundtrack?'] }
  ];
  const person = (id) => PEOPLE.find((p) => p.id === id);

  /* ---------- State and local storage ---------- */
  function sample() {
    const ago = (minutes) => Date.now() - minutes * 60000;
    return {
      me: { name: 'Alex', city: 'Phnom Penh', interests: ['Coffee', 'Photography', 'Hiking'] },
      saved: [],
      links: { dara: 'friend', sophea: 'friend', kosal: 'friend', malin: 'incoming', piseth: 'incoming', channary: 'sent' },
      chats: {
        dara: { unread: 1, messages: [
          { from: 'me', text: 'Which trail would you recommend for a first hike?', at: ago(190) },
          { from: 'them', text: 'Start with Phnom Kulen. It’s shady, and there’s a waterfall at the end.', at: ago(174) },
          { from: 'them', text: 'I’m going again on Sunday if you want company!', at: ago(42) }
        ] },
        sophea: { unread: 0, messages: [
          { from: 'them', text: 'Movie night is at my place this week. Any requests?', at: ago(1620) },
          { from: 'me', text: 'Something funny, please. I’ll bring the snacks.', at: ago(1590) }
        ] }
      }
    };
  }

  // Rebuild stored data field by field, so an old or damaged entry can't break the page.
  function clean(raw) {
    if (!raw || typeof raw !== 'object' || !raw.me) return null;
    const base = sample();
    const state = { me: base.me, saved: [], links: {}, chats: {} };
    if (typeof raw.me.name === 'string' && raw.me.name.trim()) state.me.name = raw.me.name.trim().slice(0, 40);
    if (CITIES.includes(raw.me.city)) state.me.city = raw.me.city;
    if (Array.isArray(raw.me.interests)) state.me.interests = INTERESTS.filter((i) => raw.me.interests.includes(i));
    if (Array.isArray(raw.saved)) state.saved = [...new Set(raw.saved)].filter(person);
    for (const { id } of PEOPLE) {
      const link = raw.links && raw.links[id];
      if (['friend', 'sent', 'incoming'].includes(link)) state.links[id] = link;
      const chat = raw.chats && raw.chats[id];
      if (chat && Array.isArray(chat.messages)) {
        const messages = chat.messages.filter((m) => m && typeof m.text === 'string' && Number.isFinite(m.at))
          .map((m) => ({ from: m.from === 'me' ? 'me' : 'them', text: m.text, at: m.at }));
        if (messages.length) state.chats[id] = { unread: Number(chat.unread) > 0 ? Math.floor(chat.unread) : 0, messages };
      }
    }
    return state;
  }
  function load() {
    try { return clean(JSON.parse(localStorage.getItem(STORE))) || sample(); } catch { return sample(); }
  }
  let storageWarned = false;
  function save() {
    try { localStorage.setItem(STORE, JSON.stringify(state)); return; } catch { /* handled below */ }
    if (!storageWarned) { storageWarned = true; setTimeout(() => toast('Your browser is blocking storage, so changes will be lost on reload.'), 50); }
  }

  let state = load();
  const newFilters = () => ({ q: '', city: '', interests: [], online: false, sort: 'recommended' });
  let filters = newFilters();
  const drafts = {};
  let modal = null;
  let route = { page: 'discover', sub: '' };

  /* ---------- Helpers ---------- */
  const esc = (text) => String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const first = (p) => (p.id === 'sreyneang' ? 'Srey Neang' : p.name.split(' ')[0]);
  const shared = (p) => p.interests.filter((i) => state.me.interests.includes(i));
  const linked = (kind) => PEOPLE.filter((p) => state.links[p.id] === kind);
  const unreadTotal = () => Object.values(state.chats).reduce((sum, chat) => sum + chat.unread, 0);
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  const photo = (p, cls) => `<img class="${cls}" src="assets/portraits/${p.id}.svg" alt="" width="240" height="200">`;
  const tag = (name) => `<li class="tag t-${name}">${interest(name)}${name}</li>`;
  const dot = (p) => (p.online ? '<span class="dot" title="Online (simulated)"></span><span class="sr">Online</span>' : '');
  function when(at) {
    const date = new Date(at);
    const time = date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    return date.toDateString() === new Date().toDateString() ? time : `${date.toLocaleDateString([], { month: 'short', day: 'numeric' })}, ${time}`;
  }
  let toastTimer;
  function toast(text) {
    const el = $('#toast');
    el.textContent = text;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 3200);
  }

  /* ---------- Shared pieces ---------- */
  function linkButton(p, scope) {
    const attrs = (act) => `type="button" data-act="${act}" data-id="${p.id}" data-k="${scope}-link-${p.id}"`;
    switch (state.links[p.id]) {
      case 'friend': return `<button class="btn quiet" ${attrs('profile')} aria-label="Friends with ${p.name}, view profile">${icon('check')}Friends</button>`;
      case 'sent': return `<button class="btn quiet" ${attrs('cancel')} aria-label="Requested. Cancel request to ${p.name}">${icon('clock')}Requested</button>`;
      case 'incoming': return `<button class="btn primary" ${attrs('accept')} aria-label="Accept request from ${p.name}">${icon('check')}Accept</button>`;
      default: return `<button class="btn primary" ${attrs('add')} aria-label="Add friend: ${p.name}">${icon('plus')}Add friend</button>`;
    }
  }
  function saveButton(p, scope) {
    const on = state.saved.includes(p.id);
    return `<button class="icon-btn save" type="button" data-act="bookmark" data-id="${p.id}" data-k="${scope}-save-${p.id}" aria-pressed="${on}" aria-label="Save ${p.name}">${icon('bookmark')}</button>`;
  }
  const chatLink = (p, scope) => `<a class="icon-btn" href="#messages/${p.id}" data-k="${scope}-chat-${p.id}" aria-label="Message ${p.name}">${icon('chat')}</a>`;
  const nameButton = (p, scope) => `<button class="name-btn" type="button" data-act="profile" data-id="${p.id}" data-k="${scope}-name-${p.id}">${p.name}</button>`;

  const card = (p) => `
    <li class="card">
      ${photo(p, 'card-photo')}
      <div class="card-body">
        <h3 class="name-row">${nameButton(p, 'card')}${dot(p)}</h3>
        <p class="loc">${icon('pin')}${p.city}</p>
        <ul class="tags" aria-label="Interests">${p.interests.map(tag).join('')}</ul>
        <div class="card-actions">${linkButton(p, 'card')}${chatLink(p, 'card')}</div>
      </div>
      ${saveButton(p, 'card')}
    </li>`;
  const empty = (title, text, action) => `
    <div class="empty"><img src="assets/hero.svg" alt="" width="640" height="460"><h2>${title}</h2><p>${text}</p>${action}</div>`;
  const discoverLink = '<a class="btn primary" href="#discover">Discover people</a>';

  /* ---------- Pages ---------- */
  function renderHeader() {
    const incoming = linked('incoming').length;
    const unread = unreadTotal();
    const items = [['discover', 'Discover', 'compass', 0], ['friends', 'Friends', 'users', incoming], ['messages', 'Messages', 'chat', unread], ['saved', 'Saved', 'bookmark', 0]];
    $('#nav').innerHTML = items.map(([page, label, glyph, count]) => `
      <a href="#${page}" data-k="nav-${page}" ${route.page === page ? 'aria-current="page"' : ''}>${icon(glyph)}<span>${label}</span>${count ? `<span class="badge">${count}<span class="sr"> ${page === 'friends' ? 'requests' : 'unread'}</span></span>` : ''}</a>`).join('');
    const total = incoming + unread;
    $('#header-actions').innerHTML = `
      <button class="icon-btn" type="button" data-act="notifications" data-k="bell" aria-label="Notifications${total ? `, ${total} new` : ''}">${icon('bell')}${total ? `<span class="badge" aria-hidden="true">${total}</span>` : ''}</button>
      <button class="me" type="button" data-act="edit-me" data-k="me" aria-label="Edit your profile">${esc([...state.me.name][0].toUpperCase())}</button>`;
  }

  function matches() {
    const words = filters.q.toLowerCase().split(/\s+/).filter(Boolean);
    const list = PEOPLE.filter((p) => {
      const text = [p.name, p.city, ...p.interests].join(' ').toLowerCase();
      return words.every((w) => text.includes(w)) &&
        (!filters.city || p.city === filters.city) &&
        (!filters.online || p.online) &&
        (!filters.interests.length || filters.interests.some((i) => p.interests.includes(i)));
    });
    const byName = (a, b) => a.name.localeCompare(b.name);
    const score = (p) => shared(p).length * 3 + (p.city === state.me.city ? 2 : 0) + (p.online ? 1 : 0);
    const orders = {
      recommended: (a, b) => score(b) - score(a),
      shared: (a, b) => shared(b).length - shared(a).length,
      online: (a, b) => b.online - a.online,
      name: () => 0
    };
    return list.sort((a, b) => orders[filters.sort](a, b) || byName(a, b));
  }
  function renderDiscover() {
    $('#chips').innerHTML = INTERESTS.map((i) => `<button class="chip" type="button" data-act="interest" data-id="${i}" data-k="chip-${i}" aria-pressed="${filters.interests.includes(i)}">${interest(i)}${i}</button>`).join('');
    if ($('#q').value !== filters.q) $('#q').value = filters.q;
    $('#city').value = filters.city;
    $('#online').checked = filters.online;
    $('#sort').value = filters.sort;
    $('#clear').hidden = !(filters.q.trim() || filters.city || filters.online || filters.interests.length);
    const list = matches();
    const heading = list.length ? `${plural(list.length, 'person', 'people')} to meet` : 'No matches';
    if ($('#count').textContent !== heading) $('#count').textContent = heading;
    $('#results').innerHTML = list.length ? `<ul class="grid">${list.map(card).join('')}</ul>`
      : empty('Nobody fits all of that yet', 'Try another city, or remove an interest or two.', '<button class="btn primary" type="button" data-act="clear">Clear filters</button>');
  }

  function renderFriends() {
    const tabs = [['', 'My friends', 'friend'], ['requests', 'Requests', 'incoming'], ['sent', 'Sent', 'sent']];
    const [sub, , kind] = tabs.find((t) => t[0] === route.sub) || tabs[0];
    const people = linked(kind);
    const button = (p, act, label, cls) => `<button class="btn ${cls}" type="button" data-act="${act}" data-id="${p.id}" data-k="row-${act}-${p.id}" aria-label="${label} ${p.name}">${label}</button>`;
    const actions = {
      friend: (p) => chatLink(p, 'row') + button(p, 'remove', 'Remove', 'quiet'),
      incoming: (p) => button(p, 'accept', 'Accept', 'primary') + button(p, 'decline', 'Decline', 'quiet'),
      sent: (p) => linkButton(p, 'row')
    }[kind];
    const blank = {
      friend: ['No friends here yet', 'Find someone who shares an interest and send the first request.'],
      incoming: ['No requests waiting', 'New friend requests will show up here.'],
      sent: ['No pending requests', 'When you add someone, you can follow or cancel the request here.']
    }[kind];
    $('#page-friends').innerHTML = `
      <h1 tabindex="-1">Friends</h1>
      <nav class="tabs" aria-label="Friends sections">${tabs.map(([s, label, k]) => `<a href="#friends${s && '/' + s}" data-k="tab-${k}" ${s === sub ? 'aria-current="page"' : ''}>${label}<span class="n">${linked(k).length}</span></a>`).join('')}</nav>
      ${people.length ? `<ul class="rows">${people.map((p) => `
        <li class="row">${photo(p, 'avatar')}
          <div class="row-main"><div class="name-row">${nameButton(p, 'row')}${dot(p)}</div><p>${p.city}. Likes ${p.interests.join(', ').toLowerCase()}</p></div>
          <div class="row-actions">${actions(p)}</div>
        </li>`).join('')}</ul>` : empty(blank[0], blank[1], discoverLink)}`;
  }

  function renderSaved() {
    const people = state.saved.map(person);
    $('#page-saved').innerHTML = `
      <h1 tabindex="-1">Saved</h1>
      <p class="lede">${people.length ? 'People you want to come back to.' : 'Bookmark a profile to keep it here.'}</p>
      ${people.length ? `<ul class="grid">${people.map(card).join('')}</ul>` : empty('No saved profiles', 'Select the bookmark on anyone’s card to save them for later.', discoverLink)}`;
  }

  let shownChat = null;
  function renderMessages() {
    const active = person(route.sub);
    if (active && state.chats[active.id] && state.chats[active.id].unread) { state.chats[active.id].unread = 0; save(); }
    const last = (p) => { const c = state.chats[p.id]; return c ? c.messages[c.messages.length - 1] : null; };
    const list = PEOPLE.filter((p) => state.chats[p.id] || p === active)
      .sort((a, b) => (last(b) ? last(b).at : Infinity) - (last(a) ? last(a).at : Infinity));
    const oldLog = $('.log');
    const keepScroll = oldLog && active && shownChat === `${active.id}:${last(active) ? last(active).at : 0}` ? oldLog.scrollTop : null;

    const thread = (p) => {
      const message = last(p);
      const unread = state.chats[p.id] ? state.chats[p.id].unread : 0;
      return `<li><a class="thread-link ${unread ? 'unread' : ''}" href="#messages/${p.id}" data-k="thread-${p.id}" ${p === active ? 'aria-current="true"' : ''}>
        ${photo(p, 'avatar')}<span class="row-main"><strong>${p.name}</strong><span class="preview">${message ? (message.from === 'me' ? 'You: ' : '') + esc(message.text) : 'New conversation'}</span></span>
        ${unread ? `<span class="badge">${unread}<span class="sr"> unread</span></span>` : ''}</a></li>`;
    };
    const chat = (p) => {
      const messages = state.chats[p.id] ? state.chats[p.id].messages : [];
      const openers = p.openers.filter((o) => !messages.some((m) => m.from === 'me' && m.text === o));
      return `
        <div class="chat-head">
          <a class="icon-btn back" href="#messages" aria-label="All conversations">${icon('back')}</a>
          ${photo(p, 'avatar')}
          <div class="row-main"><h2 class="name-row">${nameButton(p, 'chat')}${dot(p)}</h2><p>${p.city}</p></div>
        </div>
        <p class="demo-note">Demo conversation. ${first(p)} is fictional, and nothing you send leaves this browser.</p>
        <div class="log" tabindex="0" role="log" aria-label="Conversation with ${p.name}">
          ${messages.map((m) => `<div class="bubble ${m.from === 'me' ? 'mine' : ''}"><p><span class="sr">${m.from === 'me' ? 'You' : first(p)}: </span>${esc(m.text)}</p><time datetime="${new Date(m.at).toISOString()}">${when(m.at)}</time></div>`).join('')
            || `<div class="log-empty">${photo(p, '')}<p>Break the ice with ${first(p)}.<br>Pick a question below and make it yours.</p></div>`}
        </div>
        ${openers.length ? `<div class="openers" role="group" aria-label="Suggested questions">${openers.map((o) => `<button class="opener" type="button" data-act="opener" data-id="${p.id}" data-text="${esc(o)}">${icon('spark')}${esc(o)}</button>`).join('')}</div>` : ''}
        <form class="composer" id="composer">
          <label class="sr" for="draft">Message ${p.name}</label>
          <textarea id="draft" data-k="draft-${p.id}" rows="1" maxlength="1000" placeholder="Write a message">${'\n' + esc(drafts[p.id] || '')}</textarea>
          <button class="btn primary" type="submit" data-k="send">${icon('send')}Send</button>
        </form>`;
    };

    $('#page-messages').innerHTML = `
      <h1 tabindex="-1">Messages</h1>
      ${list.length ? `<div class="inbox ${active ? 'open' : ''}">
        <ul class="threads" aria-label="Conversations">${list.map(thread).join('')}</ul>
        <div class="chat">${active ? chat(active) : '<p class="chat-blank">Choose a conversation to read it here.</p>'}</div>
      </div>` : empty('No conversations yet', 'Open someone’s profile and start with a question.', discoverLink)}`;

    const log = $('.log');
    if (log) {
      log.scrollTop = keepScroll === null ? log.scrollHeight : keepScroll;
      shownChat = `${active.id}:${last(active) ? last(active).at : 0}`;
      syncDraft();
    } else shownChat = null;
  }
  function syncDraft() {
    const el = $('#draft');
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight + 2}px`;
    $('#composer button').disabled = !el.value.trim();
  }

  /* ---------- Dialogs ---------- */
  const closeButton = `<button class="icon-btn dlg-close" type="button" data-act="close" data-k="close" aria-label="Close">${icon('close')}</button>`;
  const dialogs = {
    profile({ id }) {
      const p = person(id);
      const both = shared(p);
      return `${closeButton}${photo(p, 'dlg-photo')}
        <div class="dlg">
          <div class="name-row"><h2 id="dialog-title" style="padding:0">${p.name}</h2>${dot(p)}</div>
          <p class="loc">${icon('pin')}${p.city}</p>
          <p class="bio">${p.bio}</p>
          <h3>Interests</h3>
          <ul class="tags">${p.interests.map(tag).join('')}</ul>
          ${both.length ? `<p class="shared-note">You both like ${both.join(' and ').toLowerCase()}.</p>` : ''}
          <h3>Break the ice</h3>
          <div class="openers">${p.openers.map((o) => `<button class="opener" type="button" data-act="opener" data-id="${id}" data-text="${esc(o)}">${icon('spark')}${esc(o)}</button>`).join('')}</div>
          <div class="dlg-actions">
            ${state.links[id] === 'friend' ? `<button class="btn quiet" type="button" data-act="remove" data-id="${id}" data-k="dlg-link-${id}">Remove friend</button>` : linkButton(p, 'dlg')}
            <a class="btn" href="#messages/${id}" data-k="dlg-chat">${icon('chat')}Message</a>
            ${saveButton(p, 'dlg')}
          </div>
        </div>`;
    },
    notifications() {
      const requests = linked('incoming');
      const chats = PEOPLE.filter((p) => state.chats[p.id] && state.chats[p.id].unread);
      const row = (p, act, title, text) => `<li><button class="note" type="button" data-act="${act}" data-id="${p.id}">${photo(p, 'avatar')}<span><strong>${title}</strong><small>${text}</small></span></button></li>`;
      return `${closeButton}<div class="dlg"><h2 id="dialog-title">Notifications</h2>
        ${requests.length || chats.length ? `<ul class="notes">
          ${chats.map((p) => row(p, 'open-chat', p.name, esc(state.chats[p.id].messages.at(-1).text))).join('')}
          ${requests.map((p) => row(p, 'open-requests', p.name, 'Sent you a friend request')).join('')}</ul>` : '<p>You’re all caught up.</p>'}</div>`;
    },
    me() {
      const { name, city, interests } = state.me;
      return `${closeButton}<form class="dlg" id="me-form"><h2 id="dialog-title">Your profile</h2>
        <p>Your city and interests shape who gets recommended.</p>
        <label class="field">Display name<input name="name" value="${esc(name)}" maxlength="40" required autocomplete="off"></label>
        <label class="field">Home city<select name="city">${CITIES.map((c) => `<option ${c === city ? 'selected' : ''}>${c}</option>`).join('')}</select></label>
        <fieldset><legend>Interests</legend><div class="chips">${INTERESTS.map((i) => `<label class="chip"><input type="checkbox" name="interests" value="${i}" ${interests.includes(i) ? 'checked' : ''}>${interest(i)}${i}</label>`).join('')}</div></fieldset>
        <div class="dlg-actions"><button class="btn quiet" type="button" data-act="close">Cancel</button><button class="btn primary" type="submit">Save profile</button></div></form>`;
    },
    confirm({ title, text, label }) {
      return `<div class="dlg"><h2 id="dialog-title">${title}</h2><p>${text}</p>
        <div class="dlg-actions"><button class="btn quiet" type="button" data-act="close" autofocus>Cancel</button><button class="btn danger" type="button" data-act="confirm">${label}</button></div></div>`;
    }
  };
  let returnKey = null;
  function openDialog(type, options = {}) {
    const el = $('#dialog');
    if (!el.open) returnKey = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.k : null;
    modal = { type, ...options };
    el.innerHTML = dialogs[type](modal);
    if (!el.open) el.showModal();
    else ($('[autofocus]', el) || $('button', el)).focus();
    el.scrollTop = 0;
  }
  const closeDialog = () => { if ($('#dialog').open) $('#dialog').close(); };

  /* ---------- Rendering ---------- */
  const renderers = { discover: renderDiscover, friends: renderFriends, messages: renderMessages, saved: renderSaved };
  const byKey = (key, root) => key && $(`[data-k="${CSS.escape(key)}"]`, root);

  function render() {
    const dialog = $('#dialog');
    const focused = document.activeElement;
    const key = focused && focused.dataset ? focused.dataset.k : null;
    const inPage = focused && focused !== document.body && !dialog.contains(focused);
    for (const page of PAGES) {
      $(`#page-${page}`).hidden = page !== route.page;
      // Empty hidden pages so each data-k focus key exists only once in the document.
      if (page !== route.page) $(page === 'discover' ? '#results' : `#page-${page}`).innerHTML = '';
    }
    renderers[route.page]();
    renderHeader(); // after the page, because opening a chat clears its unread count
    if (dialog.open && modal && modal.type === 'profile') dialog.innerHTML = dialogs.profile(modal);
    // Redrawing replaces elements, so put keyboard focus back where it was.
    if (!focused || focused.isConnected) return;
    const target = byKey(key, dialog.open ? dialog : document) || (dialog.open ? $('.dlg-close', dialog) : inPage && pageHeading());
    if (target) target.focus({ preventScroll: true });
  }
  const pageHeading = () => (route.page === 'discover' ? $('#count') : $(`#page-${route.page} h1`));

  function readRoute() {
    const [page, sub = ''] = location.hash.slice(1).split('/');
    return PAGES.includes(page) ? { page, sub } : { page: 'discover', sub: '' };
  }
  function navigate() {
    const previous = route;
    route = readRoute();
    closeDialog();
    render();
    const label = route.page[0].toUpperCase() + route.page.slice(1);
    document.title = route.page === 'discover' ? 'Pally — Find your people' : `${label} · Pally`;
    if (previous.page !== route.page) {
      window.scrollTo(0, 0);
      (route.page === 'discover' ? $('#main') : pageHeading()).focus({ preventScroll: true });
    }
  }
  function go(hash) {
    if (location.hash === hash) navigate(); else location.hash = hash;
  }

  /* ---------- Actions ---------- */
  function setLink(id, kind, message) {
    if (kind) state.links[id] = kind; else delete state.links[id];
    save(); render(); toast(message);
  }
  function clearFilters() {
    filters = { ...newFilters(), sort: filters.sort };
    render();
    $('#count').focus({ preventScroll: true });
  }
  const actions = {
    profile: (id) => openDialog('profile', { id }),
    add: (id) => setLink(id, 'sent', `Request sent to ${person(id).name}`),
    cancel: (id) => setLink(id, null, `Request to ${person(id).name} cancelled`),
    accept: (id) => setLink(id, 'friend', `You and ${person(id).name} are now friends`),
    decline: (id) => setLink(id, null, `Request from ${person(id).name} declined`),
    remove: (id) => openDialog('confirm', {
      title: `Remove ${person(id).name}?`, text: 'They’ll leave your friends list. Your conversation stays in Messages.', label: 'Remove friend',
      run: () => setLink(id, null, `${person(id).name} removed from friends`)
    }),
    bookmark(id) {
      const on = state.saved.includes(id);
      state.saved = on ? state.saved.filter((s) => s !== id) : [id, ...state.saved];
      save(); render(); toast(on ? `${person(id).name} removed from Saved` : `${person(id).name} saved`);
    },
    interest(name) {
      filters.interests = filters.interests.includes(name) ? filters.interests.filter((i) => i !== name) : [...filters.interests, name];
      const left = $('#chips').scrollLeft;
      render();
      $('#chips').scrollLeft = left;
    },
    clear: clearFilters,
    opener(id, el) {
      drafts[id] = el.dataset.text;
      go(`#messages/${id}`);
      // hashchange is asynchronous, so wait for the thread to be on the page.
      setTimeout(() => {
        const draft = $('#draft');
        if (!draft) return;
        draft.focus();
        draft.setSelectionRange(draft.value.length, draft.value.length);
      }, 60);
    },
    notifications: () => openDialog('notifications'),
    'open-chat': (id) => go(`#messages/${id}`),
    'open-requests': () => go('#friends/requests'),
    'edit-me': () => openDialog('me'),
    close: closeDialog,
    confirm() { const { run } = modal; closeDialog(); run(); }
  };

  function sendMessage() {
    const id = route.sub;
    const text = $('#draft').value.trim();
    if (!text || !person(id)) return;
    const chat = state.chats[id] || (state.chats[id] = { unread: 0, messages: [] });
    chat.messages.push({ from: 'me', text, at: Date.now() });
    delete drafts[id];
    save(); render();
    $('#draft').focus();
  }

  /* ---------- Events ---------- */
  document.addEventListener('click', (event) => {
    const el = event.target.closest('[data-act]');
    if (el) { actions[el.dataset.act](el.dataset.id, el); return; }
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    if (link.id === 'skip') { event.preventDefault(); $('#main').focus(); return; }
    // Selecting a link to the current page doesn't fire hashchange, so close any open dialog here.
    if (link.getAttribute('href') === location.hash) closeDialog();
  });
  $('#dialog').addEventListener('click', (event) => { if (event.target === event.currentTarget) closeDialog(); });
  $('#dialog').addEventListener('close', () => {
    modal = null;
    const target = byKey(returnKey, document);
    if (target && target.getClientRects().length) target.focus({ preventScroll: true });
    returnKey = null;
  });
  document.addEventListener('submit', (event) => {
    event.preventDefault();
    if (event.target.id === 'composer') sendMessage();
    if (event.target.id === 'search-form') $('.toolbar').scrollIntoView({ block: 'start' });
    if (event.target.id === 'me-form') {
      const data = new FormData(event.target);
      const name = data.get('name').trim();
      const input = event.target.elements.name;
      if (!name) { input.setCustomValidity('Enter a display name.'); input.reportValidity(); return; }
      state.me = { name, city: data.get('city'), interests: data.getAll('interests') };
      save(); closeDialog(); render(); toast('Profile saved');
    }
  });
  document.addEventListener('input', (event) => {
    if (event.target.id === 'draft') { drafts[route.sub] = event.target.value; syncDraft(); }
    if (event.target.name === 'name') event.target.setCustomValidity('');
    if (event.target.id === 'q') { filters.q = event.target.value; renderDiscover(); }
  });
  document.addEventListener('keydown', (event) => {
    if (event.target.id === 'draft' && event.key === 'Enter' && !event.shiftKey && !event.isComposing) { event.preventDefault(); sendMessage(); }
  });
  $('#city').addEventListener('change', (e) => { filters.city = e.target.value; renderDiscover(); });
  $('#sort').addEventListener('change', (e) => { filters.sort = e.target.value; renderDiscover(); });
  $('#online').addEventListener('change', (e) => { filters.online = e.target.checked; renderDiscover(); });
  $('#clear').addEventListener('click', clearFilters);
  $('#reset').addEventListener('click', () => openDialog('confirm', {
    title: 'Reset the demo?', text: 'This clears your profile, requests, saved people, and messages, then restores the sample data.', label: 'Reset demo',
    run() {
      state = sample(); filters = newFilters();
      for (const id of Object.keys(drafts)) delete drafts[id];
      save(); go('#discover'); toast('Demo reset');
    }
  }));
  window.addEventListener('hashchange', navigate);
  window.addEventListener('storage', (event) => { if (event.key === STORE || event.key === null) { state = load(); render(); } });

  /* ---------- Start ---------- */
  document.querySelectorAll('[data-icon]').forEach((el) => { el.innerHTML = icon(el.dataset.icon); });
  $('#city').innerHTML = '<option value="">All cities</option>' + CITIES.map((c) => `<option>${c}</option>`).join('');
  route = readRoute();
  render();
})();
