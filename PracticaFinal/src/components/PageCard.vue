<template>
  <section class="page-card">
    <h2 class="page-title">{{ title }}</h2>
    <slot />
  </section>
</template>

<script setup>
defineProps({
  title: {
    type: String,
    required: true
  }
})
</script>