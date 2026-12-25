<script setup lang="ts">
export interface FlowStepItem {
  step: string
  title: string
  desc: string
}

defineProps<{
  steps: FlowStepItem[]
}>()
</script>

<template>
  <div class="flow-steps">
    <div v-for="(item, idx) in steps" :key="item.step" class="flow-step-card">
      <div class="flow-step-num">{{ item.step }}</div>
      <div class="flow-step-title">{{ item.title }}</div>
      <p class="flow-step-desc">{{ item.desc }}</p>
      <div v-if="idx < steps.length - 1" class="flow-step-arrow" aria-hidden="true">→</div>
    </div>
  </div>
</template>
