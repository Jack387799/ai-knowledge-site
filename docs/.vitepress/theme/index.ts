import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import ToolCardGrid from './components/ToolCardGrid.vue'
import './custom.css'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('ToolCardGrid', ToolCardGrid)
  }
} satisfies Theme
