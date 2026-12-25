<script setup lang="ts">
import { onMounted } from 'vue'
import { useRouter } from 'vitepress'

const props = defineProps<{
  to: string
  title: string
}>()

const router = useRouter()

onMounted(() => {
  router.go(props.to)
})
</script>

<template>
  <div style="padding: 28px 20px; border-radius: 14px; border: 1px solid var(--vp-c-divider); background: var(--vp-c-bg-soft); margin: 24px 0;">
    <h1 style="margin-top: 0;">页面已迁移</h1>
    <p>「{{ title }}」已整理归档至最新分区，正在为你自动跳转……</p>
    <p>如果没有自动跳转，请点击：<a :href="to">{{ to }}</a></p>
  </div>
</template>
