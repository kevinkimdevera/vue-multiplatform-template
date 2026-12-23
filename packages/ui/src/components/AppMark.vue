<script setup lang="ts">
withDefaults(defineProps<{ size?: number }>(), { size: 32 })
</script>

<template>
  <!-- The same drawing as apps/web/public/icon.svg, inline so that every shell has it. -->
  <svg viewBox="0 0 512 512" :width="size" :height="size" aria-hidden="true">
    <rect width="512" height="512" rx="96" fill="#14171b" />
    <path d="M96 128h80l80 138 80-138h80L256 404z" fill="#42b883" />
    <path d="M176 128h50l30 52 30-52h50l-80 138z" fill="#35495e" />
  </svg>
</template>
