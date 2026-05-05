<script setup lang="ts">
import { ref } from 'vue'

const props = withDefaults(defineProps<{
  title: string
  defaultOpen?: boolean
}>(), {
  defaultOpen: true,
})

const isOpen = ref(props.defaultOpen)
const contentId = `collapsible-${Math.random().toString(36).slice(2)}`
</script>

<template>
  <div class="collapsible-section">
    <h2 class="collapsible-heading">
      <button
        type="button"
        class="collapsible-header"
        :aria-expanded="isOpen"
        :aria-controls="contentId"
        :data-testid="`collapsible-header-${title.toLowerCase().replace(/\s+/g, '-')}`"
        @click="isOpen = !isOpen"
        @keydown.space.prevent="isOpen = !isOpen"
      >
        <span class="collapsible-title">{{ title }}</span>
        <span class="chevron" aria-hidden="true">&#x25BE;</span>
      </button>
    </h2>
    <div :id="contentId" v-show="isOpen" class="collapsible-content">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.collapsible-heading {
  margin: 0;
  padding: 0;
  font-size: inherit;
  font-weight: inherit;
}

.collapsible-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  background: none;
  border: none;
  cursor: pointer;
  padding: 8px 0;
  color: var(--color-text-primary);
  font-family: 'Inter', sans-serif;
  font-size: 1rem;
  font-weight: 600;
}

.collapsible-header:focus-visible {
  outline: 2px solid var(--color-accent-streak);
  outline-offset: 2px;
  border-radius: 4px;
}

.chevron {
  transition: transform 200ms ease;
}

.collapsible-header[aria-expanded="false"] .chevron {
  transform: rotate(-90deg);
}

@media (prefers-reduced-motion: reduce) {
  .chevron {
    transition: none;
  }
}
</style>
