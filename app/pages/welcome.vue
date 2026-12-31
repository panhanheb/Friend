<script setup lang="ts">
const description = 'Find friends in Cambodia through the things you both enjoy, then share your days in pictures.'
useSeoMeta({ description, ogTitle: 'Pally — Find your people', ogDescription: description })
const heading = useTemplateRef('heading')
usePageFocus(heading)
</script>

<template>
  <div class="hero tall">
    <div class="wrap hero-in">
      <div class="hero-copy">
        <h1 ref="heading" tabindex="-1">Find your people</h1>
        <p>Meet someone nearby who loves what you love. Become friends, talk, and share your days in pictures.</p>
        <div class="hero-actions">
          <NuxtLink class="btn primary" to="/register">Create account</NuxtLink>
          <NuxtLink class="btn quiet" to="/login">Log in</NuxtLink>
        </div>
      </div>
      <img class="hero-art" src="/hero.svg" width="640" height="460" alt="Three friends smiling together for a selfie">
    </div>
  </div>
</template>
