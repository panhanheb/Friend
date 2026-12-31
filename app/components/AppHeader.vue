<script setup lang="ts">
const route = useRoute()
const { me, overview } = usePally()
const { openModal } = useUi()

const items = computed(() => {
  const list: { to: string, label: string, icon: ControlIcon, count: number, unit: string }[] = [
    { to: '/', label: 'Home', icon: 'home', count: 0, unit: '' },
    { to: '/discover', label: 'Discover', icon: 'compass', count: 0, unit: '' },
    { to: '/friends', label: 'Friends', icon: 'users', count: overview.value.requests, unit: 'requests' },
    { to: '/messages', label: 'Messages', icon: 'chat', count: overview.value.unread, unit: 'unread' },
    { to: '/profile', label: 'Profile', icon: 'user', count: 0, unit: '' },
  ]
  return list
})
const isActive = (to: string) => to === '/' ? route.path === '/' : route.path === to || route.path.startsWith(`${to}/`)
</script>

<template>
  <header class="header">
    <div class="wrap header-in">
      <NuxtLink class="logo" :to="me ? '/' : '/welcome'" aria-label="Pally home"><img src="/logo.svg" alt="" width="36" height="36">Pally</NuxtLink>
      <template v-if="me?.name">
        <nav class="nav" aria-label="Main">
          <NuxtLink v-for="item in items" :key="item.to" :to="item.to" :aria-current="isActive(item.to) ? 'page' : undefined">
            <AppIcon :name="item.icon" /><span>{{ item.label }}</span>
            <span v-if="item.count" class="badge">{{ item.count }}<span class="sr"> {{ item.unit }}</span></span>
          </NuxtLink>
        </nav>
        <div class="header-actions">
          <NuxtLink class="icon-btn" to="/create" aria-label="Create post"><AppIcon name="image" /></NuxtLink>
          <button id="bell" class="icon-btn" type="button" :aria-label="overview.notices ? `Notifications, ${overview.notices} new` : 'Notifications'" @click="openModal({ type: 'notifications' })">
            <AppIcon name="bell" /><span v-if="overview.notices" class="badge" aria-hidden="true">{{ overview.notices }}</span>
          </button>
        </div>
      </template>
      <div v-else-if="!me" class="header-actions guest-actions">
        <NuxtLink class="btn quiet" to="/login">Log in</NuxtLink>
        <NuxtLink class="btn primary" to="/register">Create account</NuxtLink>
      </div>
    </div>
  </header>
</template>
