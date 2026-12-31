<script setup lang="ts">
import type { Interest } from '~/utils/icons'

const { filters, results, active, clearFilters } = useDiscover()
const heading = useTemplateRef('heading')
const count = useTemplateRef('count')
const toolbar = useTemplateRef('toolbar')
usePageFocus(heading)

const description = 'Find friends in Cambodia through the things you both enjoy. An interactive prototype with fictional profiles.'
useSeoMeta({ description, ogTitle: 'Pally — Find your people', ogDescription: description })

const summary = computed(() => {
  const n = results.value.length
  return n ? `${n} ${n === 1 ? 'person' : 'people'} to meet` : 'No matches'
})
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
          <p>Pick a city or a hobby, meet someone who loves it too, and say hello with a good question.</p>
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
          <p class="crowd">
            <span class="stack"><PersonPhoto v-for="p in PEOPLE.slice(0, 6)" :key="p.id" :person="p" class="avatar" /></span>
            {{ PEOPLE.length }} people in {{ CITIES.length }} cities
          </p>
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
            <option value="online">Online first</option>
            <option value="name">Name</option>
          </select>
        </label>
      </div>
      <ul v-if="results.length" class="grid"><ProfileCard v-for="p in results" :key="p.id" :person="p" /></ul>
      <EmptyState v-else title="Nobody fits all of that yet" text="Try another city, or remove an interest or two.">
        <button class="btn primary" type="button" @click="clear">Clear filters</button>
      </EmptyState>
    </div>
  </div>
</template>
