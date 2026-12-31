<script setup lang="ts">
useHead({ title: 'Set up profile' })
const heading = useTemplateRef('heading')
usePageFocus(heading)
</script>

<template>
  <div class="wrap page narrow">
    <h1 ref="heading" tabindex="-1">Set up your profile</h1>
    <p class="lede">Only a display name is needed. Interests help people find you.</p>
    <ProfileForm action="Save and find people" @saved="navigateTo('/discover')" />
  </div>
</template>
