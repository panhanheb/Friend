<script setup lang="ts">
const { act } = usePally()
const { linked } = await useFriends()
const request = computed(() => linked('incoming')[0])
const friends = computed(() => linked('friend').sort((a, b) => Number(b.online) - Number(a.online)))
</script>

<template>
  <aside class="side side-right" aria-label="Friends">
    <section v-if="request" class="side-request">
      <div class="side-head"><h2>Friend requests</h2><NuxtLink to="/friends/requests">See all</NuxtLink></div>
      <div class="side-person">
        <PersonPhoto :person="request" class="avatar" />
        <div class="row-main"><NuxtLink class="name-btn" :to="`/people/${request.id}`">{{ request.name }}</NuxtLink>
          <div class="row-actions"><FriendButton :person="request" /><button class="btn quiet" type="button" :aria-label="`Decline ${request.name}`" @click="act(request, 'decline')">Decline</button></div>
        </div>
      </div>
    </section>
    <div class="side-head"><h2>Contacts</h2></div>
    <ul v-if="friends.length">
      <li v-for="p in friends" :key="p.id">
        <NuxtLink class="side-link" :to="`/messages/${p.id}`"><span class="with-dot"><PersonPhoto :person="p" class="avatar" /><OnlineDot :person="p" /></span>{{ p.name }}</NuxtLink>
      </li>
    </ul>
    <p v-else class="muted side-note">Friends you add show up here, ready to message.</p>
  </aside>
</template>
