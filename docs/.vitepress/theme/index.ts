import { h } from 'vue'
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
import NavAuthButton from './components/NavAuthButton.vue'
import ArticleLearningBar from './components/ArticleLearningBar.vue'
import AuthView from './components/AuthView.vue'
import AccountCenter from './components/AccountCenter.vue'
import AdminDashboard from './components/AdminDashboard.vue'
import StudyPlanManager from './components/StudyPlanManager.vue'
import FeedbackBox from './components/FeedbackBox.vue'
import CatalogSearch from './components/CatalogSearch.vue'
import { syncReadingHint } from './lib/readingContext'
import ReadingPager from './components/ReadingPager.vue'
import TopicTrail from './components/TopicTrail.vue'
import TopicReading from './components/TopicReading.vue'
import './tokens.css'
import './custom.css'

export default {
  extends: DefaultTheme,
  Layout() {
    return h(DefaultTheme.Layout, null, {
      'nav-bar-content-after': () => h(NavAuthButton),
      'sidebar-nav-before': () => h(CatalogSearch),
      'doc-before': () => h(TopicTrail),
      'doc-after': () => [h(ArticleLearningBar), h(ReadingPager)]
    })
  },
  enhanceApp({ app, router }) {
    router.onAfterRouteChange = syncReadingHint
    app.component('TopicReading', TopicReading)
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
    app.component('AuthView', AuthView)
    app.component('AccountCenter', AccountCenter)
    app.component('AdminDashboard', AdminDashboard)
    app.component('StudyPlanManager', StudyPlanManager)
    app.component('FeedbackBox', FeedbackBox)
  }
} satisfies Theme
