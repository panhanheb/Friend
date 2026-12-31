<script setup lang="ts">
useHead({ title: 'Edit profile' })
const { toast } = useUi()
const heading = useTemplateRef('heading')
usePageFocus(heading)
async function saved() {
  await navigateTo('/profile')
  toast('Profile saved')
}
</script>

<template>
  <div class="wrap page narrow">
    <h1 ref="heading" tabindex="-1">Edit profile</h1>
    <ProfileForm action="Save changes" @saved="saved"><NuxtLink class="btn quiet" to="/profile">Cancel</NuxtLink></ProfileForm>
  </div>
</template>
