<script setup lang="ts">
useHead({ title: 'Discover' })
const heading = useTemplateRef('heading')
const count = useTemplateRef('count')
const toolbar = useTemplateRef('toolbar')
usePageFocus(heading)
const { filters, results, total, active, more, clearFilters, error, refresh } = await useDiscover()

const summary = computed(() => total.value ? `${total.value} ${total.value === 1 ? 'person' : 'people'} to meet` : 'No matches')
function toggle(interest: Interest) {
  const list = filters.value.interests
  filters.value.interests = list.includes(interest) ? list.filter(i => i !== interest) : [...list, interest]
}
function clear() {
  clearFilters()
  count.value?.focus({ preventScroll: true }) // the button that was selected disappears
}
</script>

<template>
  <div>
    <div class="hero">
      <div class="wrap hero-in">
        <div class="hero-copy">
          <h1 ref="heading" tabindex="-1">Find your people</h1>
          <p>Pick a city or a hobby, meet someone who loves it too, and send a friend request.</p>
          <form class="search" role="search" @submit.prevent="toolbar?.scrollIntoView({ block: 'start' })">
            <label class="search-field">
              <AppIcon name="search" /><span class="sr">Search by name, city, or interest</span>
              <input id="q" v-model="filters.q" type="search" placeholder="Name, city, or interest" autocomplete="off" maxlength="60">
            </label>
            <label class="search-city">
              <AppIcon name="pin" /><span class="sr">City</span>
              <select id="city" v-model="filters.city">
                <option value="">All cities</option>
                <option v-for="c in CITIES" :key="c" :value="c">{{ c }}</option>
              </select>
            </label>
            <button class="btn primary" type="submit">Search</button>
          </form>
        </div>
        <img class="hero-art" src="/hero.svg" width="640" height="460" alt="Three friends smiling together for a selfie">
      </div>
    </div>
    <div class="wrap">
      <div id="chips" class="chips" role="group" aria-label="Filter by interest">
        <button v-for="i in INTERESTS" :key="i" class="chip" type="button" :data-id="i" :aria-pressed="filters.interests.includes(i)" @click="toggle(i)">
          <InterestIcon :name="i" />{{ i }}
        </button>
      </div>
      <div ref="toolbar" class="toolbar">
        <h2 ref="count" role="status" tabindex="-1">{{ summary }}</h2>
        <button v-if="active" class="btn text" type="button" @click="clear">Clear filters</button>
        <span class="grow" />
        <label class="switch"><input v-model="filters.online" type="checkbox" role="switch"><span class="track" aria-hidden="true" />Online now</label>
        <label class="sort"><span>Sort by</span>
          <select id="sort" v-model="filters.sort">
            <option value="recommended">Recommended</option>
            <option value="shared">Shared interests</option>
            <option value="online">Recently online</option>
            <option value="name">Name</option>
          </select>
        </label>
      </div>
      <LoadProblem v-if="error" :error="error" @retry="refresh()" />
      <template v-else-if="results.length">
        <ul class="grid"><ProfileCard v-for="p in results" :key="p.id" :person="p" /></ul>
        <button v-if="total > results.length" class="btn quiet more" type="button" @click="more">Show more people</button>
      </template>
      <EmptyState v-else-if="active" title="Nobody fits all of that yet" text="Try another city, or remove an interest or two.">
        <button class="btn primary" type="button" @click="clear">Clear filters</button>
      </EmptyState>
      <EmptyState v-else title="You’re early" text="Nobody else has joined yet. Invite a friend, or share your first post.">
        <NuxtLink class="btn primary" to="/create">Create your first post</NuxtLink>
      </EmptyState>
    </div>
  </div>
</template>
