import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import ToolCardGrid from './components/ToolCardGrid.vue'
import ToolsDirectory from './components/ToolsDirectory.vue'
import HomeShowcase from './components/HomeShowcase.vue'
import './custom.css'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('ToolCardGrid', ToolCardGrid)
    app.component('ToolsDirectory', ToolsDirectory)
    app.component('HomeShowcase', HomeShowcase)
  }
} satisfies Theme
