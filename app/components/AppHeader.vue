<script setup lang="ts">
const route = useRoute()
const { me, overview, logOut } = usePally()
const { openModal } = useUi()
const filters = useDiscoverFilters()
const search = ref('')

const items = computed(() => {
  const list: { to: string, label: string, icon: ControlIcon, count: number, unit: string }[] = [
    { to: '/', label: 'Home', icon: 'home', count: 0, unit: '' },
    { to: '/friends', label: 'Friends', icon: 'users', count: overview.value.requests, unit: 'requests' },
    { to: '/discover', label: 'Discover', icon: 'compass', count: 0, unit: '' },
    { to: '/messages', label: 'Messages', icon: 'chat', count: overview.value.unread, unit: 'unread' },
    { to: '/profile', label: 'Profile', icon: 'user', count: 0, unit: '' },
  ]
  return list
})
const isActive = (to: string) => to === '/' ? route.path === '/' : route.path === to || route.path.startsWith(`${to}/`)
async function find() {
  filters.value.q = search.value
  search.value = ''
  await navigateTo('/discover')
}
</script>

<template>
  <header class="header">
    <div class="header-in">
      <div class="header-start">
        <NuxtLink class="logo" :to="me ? '/' : '/welcome'" aria-label="Pally home"><img src="/logo.svg" alt="" width="40" height="40"><span>Pally</span></NuxtLink>
        <form v-if="me?.name && route.path !== '/discover'" class="header-search" role="search" @submit.prevent="find">
          <AppIcon name="search" /><label class="sr" for="header-q">Search Pally</label>
          <input id="header-q" v-model="search" type="search" placeholder="Search Pally" autocomplete="off" maxlength="60">
        </form>
      </div>
      <template v-if="me?.name">
        <nav class="nav" aria-label="Main">
          <NuxtLink v-for="item in items" :key="item.to" :to="item.to" :title="item.label" :aria-current="isActive(item.to) ? 'page' : undefined">
            <AppIcon :name="item.icon" /><span class="nav-label">{{ item.label }}</span>
            <span v-if="item.count" class="badge">{{ item.count }}<span class="sr"> {{ item.unit }}</span></span>
          </NuxtLink>
        </nav>
        <div class="header-actions">
          <NuxtLink class="icon-btn" to="/create" aria-label="Create post" title="Create post"><AppIcon name="add" /></NuxtLink>
          <button id="bell" class="icon-btn" type="button" title="Notifications" :aria-label="overview.notices ? `Notifications, ${overview.notices} new` : 'Notifications'" @click="openModal({ type: 'notifications' })">
            <AppIcon name="bell" /><span v-if="overview.notices" class="badge" aria-hidden="true">{{ overview.notices }}</span>
          </button>
          <MoreMenu class="account-menu" label="Your account">
            <template #trigger><PersonPhoto :person="me" class="avatar" /></template>
            <NuxtLink to="/profile"><PersonPhoto :person="me" class="avatar" /><strong>{{ me.name }}</strong></NuxtLink>
            <NuxtLink to="/saved"><AppIcon name="bookmark" />Saved</NuxtLink>
            <NuxtLink to="/settings"><AppIcon name="gear" />Settings</NuxtLink>
            <button type="button" @click="logOut"><AppIcon name="exit" />Log out</button>
          </MoreMenu>
        </div>
      </template>
      <div v-else-if="!me && route.path !== '/welcome'" class="header-actions guest-actions">
        <NuxtLink class="btn quiet" to="/login">Log in</NuxtLink>
        <NuxtLink class="btn primary" to="/register">Create account</NuxtLink>
      </div>
    </div>
  </header>
</template>
