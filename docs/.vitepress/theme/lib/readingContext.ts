import { computed, onMounted, ref } from 'vue'
import { useData } from 'vitepress'
import { topicFor } from '../../../data/knowledge'
import { LEARNING_PATHS } from './learningPaths'

// A same-page navigation can change the query without replacing page data.
const key = ref<string | null>(null)
export function syncReadingHint() {
  if (typeof window !== 'undefined') key.value = new URLSearchParams(window.location.search).get('learn')
}

export function useReadingContext() {
  const { page } = useData()
  const url = computed(() => '/' + page.value.relativePath.replace(/\/index\.md$/, '/').replace(/\.md$/, ''))
  const topic = computed(() => topicFor(url.value))
  // Server HTML has no query string. Apply the route only after hydration.
  const ready = ref(false)
  onMounted(() => { ready.value = true })
  const path = computed(() => ready.value ? LEARNING_PATHS.find(p =>
    p.key === key.value && p.items.some(item => item.id === url.value)
  ) : undefined)
  return { url, topic, path }
}
