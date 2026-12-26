<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'
import { topics } from '../../../data/knowledge'

const { page } = useData()
const current = computed(() => topics.find(t => t.link + '.md' === '/' + page.value.relativePath))
</script>

<template>
  <component v-if="current" :is="current.sequential ? 'ol' : 'ul'" class="topic-reading">
    <li v-for="item in current.items" :key="item.link">
      <a :href="item.link">{{ item.text }}</a>
      <span>{{ item.detail }}</span>
    </li>
  </component>
</template>

<style scoped>
.topic-reading span { display: block; color: var(--xp-text-2); font-size: 15px; }
</style>
