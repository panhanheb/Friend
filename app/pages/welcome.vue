<script setup lang="ts">
const description = 'Find friends in Cambodia through the things you both enjoy, then share your days in pictures.'
useSeoMeta({ description, ogTitle: 'Pally — Find your people', ogDescription: description })
const heading = useTemplateRef('heading')
usePageFocus(heading)
</script>

<template>
  <div class="welcome">
    <div class="wrap welcome-in">
      <div class="welcome-copy">
        <h1 ref="heading" tabindex="-1">Find your people</h1>
        <p>Meet someone nearby who loves what you love. Become friends, talk, and share your days in pictures.</p>
        <img src="/hero.svg" width="640" height="460" alt="Three friends smiling together for a selfie">
      </div>
      <LoginForm class="panel" />
    </div>
  </div>
</template>
