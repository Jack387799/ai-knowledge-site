<script setup lang="ts">
defineProps<{
  badPrompt: string
  badResult: string
  goodPrompt: string
  goodResult: string
}>()
</script>

<template>
  <div class="chat-compare">
    <div class="chat-col bad">
      <div class="chat-col-head">
        <span class="chat-badge bad">普通问法（容易得到空话）</span>
      </div>
      <div class="chat-bubble user">
        <div class="bubble-label">你问 AI</div>
        <p>{{ badPrompt }}</p>
      </div>
      <div class="chat-bubble ai">
        <div class="bubble-label">AI 回复（偏泛、难直接用）</div>
        <p>{{ badResult }}</p>
      </div>
    </div>

    <div class="chat-col good">
      <div class="chat-col-head">
        <span class="chat-badge good">高手问法（直接可用）</span>
      </div>
      <div class="chat-bubble user good-user">
        <div class="bubble-label">你问 AI</div>
        <p>{{ goodPrompt }}</p>
      </div>
      <div class="chat-bubble ai good-ai">
        <div class="bubble-label">AI 回复（结构清晰、拿来即用）</div>
        <p style="white-space: pre-line;">{{ goodResult }}</p>
      </div>
    </div>
  </div>
</template>
