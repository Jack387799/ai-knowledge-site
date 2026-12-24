<script setup lang="ts">
export interface ToolItem {
  name: string
  desc: string
  url: string
  price: '免费' | '免费+付费' | '付费'
}

defineProps<{
  items: ToolItem[]
}>()

function tagClass(price: ToolItem['price']) {
  if (price === '免费') return 'free'
  if (price === '付费') return 'paid'
  return 'freemium'
}
</script>

<template>
  <div class="tool-grid">
    <a
      v-for="item in items"
      :key="item.name"
      class="tool-card"
      :href="item.url"
      target="_blank"
      rel="noopener noreferrer"
    >
      <div>
        <div class="tool-card-header">
          <span class="tool-card-title">{{ item.name }}</span>
          <span class="tool-card-tag" :class="tagClass(item.price)">{{ item.price }}</span>
        </div>
        <p class="tool-card-desc">{{ item.desc }}</p>
      </div>
      <div class="tool-card-link">直达官网 →</div>
    </a>
  </div>
</template>
