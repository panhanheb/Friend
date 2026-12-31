<script setup lang="ts">
const { state, incoming, unreadPeople } = usePally()
const { closeModal } = useUi()
</script>

<template>
  <div class="dlg">
    <h2 id="dialog-title">Notifications</h2>
    <ul v-if="incoming.length || unreadPeople.length" class="notes">
      <li v-for="p in unreadPeople" :key="p.id">
        <NuxtLink class="note" :to="`/messages/${p.id}`" @click="closeModal">
          <PersonPhoto :person="p" class="avatar" />
          <span><strong>{{ p.name }}</strong><small>{{ state.chats[p.id]?.messages.at(-1)?.text }}</small></span>
        </NuxtLink>
      </li>
      <li v-for="p in incoming" :key="p.id">
        <NuxtLink class="note" to="/friends/requests" @click="closeModal">
          <PersonPhoto :person="p" class="avatar" />
          <span><strong>{{ p.name }}</strong><small>Sent you a friend request</small></span>
        </NuxtLink>
      </li>
    </ul>
    <p v-else>You’re all caught up.</p>
  </div>
</template>
