<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { withBase } from 'vitepress'
import type { ToolItem } from '../../../data/tools'

const props = defineProps<{ tool: ToolItem }>()
const image = ref<HTMLImageElement>()
const failedLogo = ref<string>()

// 首屏图片可能在静态页面完成水合前就已触发 error。
onMounted(() => {
  if (image.value?.complete && !image.value.naturalWidth) {
    failedLogo.value = props.tool.logo
  }
})
</script>

<template>
  <span class="xp-tool-logo" aria-hidden="true">
    <img
      v-if="failedLogo !== tool.logo"
      ref="image"
      :class="{ 'has-padding': tool.logoPadded }"
      :src="withBase('/images/tools/' + tool.logo)"
      alt=""
      width="30"
      height="30"
      loading="lazy"
      decoding="async"
      @error="failedLogo = tool.logo"
    />
    <span v-else :style="{ color: tool.color }">{{ tool.name.slice(0, 1).toUpperCase() }}</span>
  </span>
</template>

<style scoped>
.xp-tool-logo {
  display: grid;
  place-items: center;
  flex: none;
  width: 42px;
  height: 42px;
  border: 1px solid var(--xp-border);
  border-radius: 11px;
  /* 两种主题均用白色衬底，保留透明和黑色标识的原色与对比度。 */
  background: #fff;
  font-size: 16px;
  font-weight: 700;
}

.xp-tool-logo img {
  width: 30px;
  height: 30px;
  object-fit: contain;
  margin: 0;
  border: none;
  border-radius: 6px;
  box-shadow: none;
}

.xp-tool-logo img.has-padding {
  width: 38px;
  height: 38px;
  border-radius: 9px;
}
</style>
