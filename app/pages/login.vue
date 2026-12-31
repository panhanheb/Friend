<script setup lang="ts">
useHead({ title: 'Log in' })
const route = useRoute()
const heading = useTemplateRef('heading')
usePageFocus(heading)
</script>

<template>
  <div class="wrap page narrow">
    <h1 ref="heading" tabindex="-1">Log in</h1>
    <p v-if="route.query.next" class="lede">Log in to open that page.</p>
    <LoginForm />
  </div>
</template>
