import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import ToolCardGrid from './components/ToolCardGrid.vue'
import ToolsDirectory from './components/ToolsDirectory.vue'
import HomeHero from './components/HomeHero.vue'
import HomeShowcase from './components/HomeShowcase.vue'
import ChatCompare from './components/ChatCompare.vue'
import FlowSteps from './components/FlowSteps.vue'
import PromptSquare from './components/PromptSquare.vue'
import MathInteractive from './components/MathInteractive.vue'
import RedirectNotice from './components/RedirectNotice.vue'
import AiConceptsLab from './components/AiConceptsLab.vue'
import './tokens.css'
import './custom.css'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('ToolCardGrid', ToolCardGrid)
    app.component('ToolsDirectory', ToolsDirectory)
    app.component('HomeHero', HomeHero)
    app.component('HomeShowcase', HomeShowcase)
    app.component('ChatCompare', ChatCompare)
    app.component('FlowSteps', FlowSteps)
    app.component('PromptSquare', PromptSquare)
    app.component('MathInteractive', MathInteractive)
    app.component('RedirectNotice', RedirectNotice)
    app.component('AiConceptsLab', AiConceptsLab)
  }
} satisfies Theme
