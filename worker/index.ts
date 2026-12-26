import type { Env } from './types'
import { jsonErr } from './types'
import { verifyCsrf } from './lib/security'
import {
  handleForgotPassword,
  handleLogin,
  handleLogout,
  handleMe,
  handleRegister,
  handleResendVerification,
  handleResetPassword,
  handleVerifyEmail
} from './routes/auth'
import { handleDeleteAccount, handleGetProfile, handlePatchProfile } from './routes/user'
import {
  handleAddFavorite,
  handleDeleteFavorite,
  handleDeleteHistory,
  handleGetFavorites,
  handleGetHistory,
  handleGetProgress,
  handleMergeFavorites,
  handleMergeProgress,
  handlePostHistory,
  handlePutProgress
} from './routes/learning'
import {
  handleCreatePlan,
  handleDeleteExperiment,
  handleDeletePlan,
  handleGetExperiments,
  handleGetPlans,
  handleSaveExperiment,
  handleUpdatePlan
} from './routes/edu'
import {
  handleAdminStats,
  handleAdminUpdateFeedback,
  handleAdminUpdateUser,
  handleAnalyticsHit,
  handleHealth,
  handleSubmitFeedback
} from './routes/ops'

async function routeApi(request: Request, env: Env, pathname: string): Promise<Response> {
  const method = request.method.toUpperCase()

  if (!verifyCsrf(request)) {
    return jsonErr('跨站请求校验未通过', 403, 'CSRF_REJECTED')
  }

  if (pathname === '/api/health' && method === 'GET') {
    return handleHealth(env)
  }

  // Auth routes
  if (pathname === '/api/auth/register' && method === 'POST') return handleRegister(request, env)
  if (pathname === '/api/auth/verify-email' && method === 'POST') return handleVerifyEmail(request, env)
  if (pathname === '/api/auth/resend-verification' && method === 'POST') {
    return handleResendVerification(request, env)
  }
  if (pathname === '/api/auth/forgot-password' && method === 'POST') {
    return handleForgotPassword(request, env)
  }
  if (pathname === '/api/auth/reset-password' && method === 'POST') {
    return handleResetPassword(request, env)
  }
  if (pathname === '/api/auth/login' && method === 'POST') return handleLogin(request, env)
  if (pathname === '/api/auth/logout' && method === 'POST') return handleLogout(request, env)
  if (pathname === '/api/auth/me' && method === 'GET') return handleMe(request, env)

  // User profile routes
  if (pathname === '/api/user/profile' && method === 'GET') return handleGetProfile(request, env)
  if (pathname === '/api/user/profile' && method === 'PATCH') return handlePatchProfile(request, env)
  if (pathname === '/api/user/account' && method === 'DELETE') return handleDeleteAccount(request, env)

  // Favorites routes
  if (pathname === '/api/favorites' && method === 'GET') return handleGetFavorites(request, env)
  if (pathname === '/api/favorites' && method === 'POST') return handleAddFavorite(request, env)
  if (pathname === '/api/favorites/merge' && method === 'POST') return handleMergeFavorites(request, env)
  if (pathname.startsWith('/api/favorites/') && method === 'DELETE') {
    const id = pathname.slice('/api/favorites/'.length)
    return handleDeleteFavorite(request, env, id)
  }

  // Learning progress routes
  if (pathname === '/api/progress' && method === 'GET') return handleGetProgress(request, env)
  if (pathname === '/api/progress/merge' && method === 'POST') return handleMergeProgress(request, env)
  if (pathname.startsWith('/api/progress/') && method === 'PUT') {
    const articleId = pathname.slice('/api/progress/'.length)
    return handlePutProgress(request, env, articleId)
  }

  // Reading history routes
  if (pathname === '/api/history' && method === 'GET') return handleGetHistory(request, env)
  if (pathname === '/api/history' && method === 'POST') return handlePostHistory(request, env)
  if (pathname === '/api/history' && method === 'DELETE') return handleDeleteHistory(request, env)
  if (pathname.startsWith('/api/history/') && method === 'DELETE') {
    const articleId = pathname.slice('/api/history/'.length)
    return handleDeleteHistory(request, env, articleId)
  }

  // Edu tools routes
  if (pathname === '/api/edu/plans' && method === 'GET') return handleGetPlans(request, env)
  if (pathname === '/api/edu/plans' && method === 'POST') return handleCreatePlan(request, env)
  if (pathname.startsWith('/api/edu/plans/') && method === 'PATCH') {
    const id = pathname.slice('/api/edu/plans/'.length)
    return handleUpdatePlan(request, env, id)
  }
  if (pathname.startsWith('/api/edu/plans/') && method === 'DELETE') {
    const id = pathname.slice('/api/edu/plans/'.length)
    return handleDeletePlan(request, env, id)
  }

  if (pathname === '/api/edu/experiments' && method === 'GET') return handleGetExperiments(request, env)
  if (pathname === '/api/edu/experiments' && method === 'POST') return handleSaveExperiment(request, env)
  if (pathname.startsWith('/api/edu/experiments/') && method === 'DELETE') {
    const id = pathname.slice('/api/edu/experiments/'.length)
    return handleDeleteExperiment(request, env, id)
  }

  // Analytics & feedback
  if (pathname === '/api/analytics/hit' && method === 'POST') return handleAnalyticsHit(request, env)
  if (pathname === '/api/feedback' && method === 'POST') return handleSubmitFeedback(request, env)

  // Admin routes
  if (pathname === '/api/admin/stats' && method === 'GET') return handleAdminStats(request, env)
  if (pathname.startsWith('/api/admin/users/') && method === 'PATCH') {
    const id = pathname.slice('/api/admin/users/'.length)
    return handleAdminUpdateUser(request, env, id)
  }
  if (pathname.startsWith('/api/admin/feedback/') && method === 'PATCH') {
    const id = pathname.slice('/api/admin/feedback/'.length)
    return handleAdminUpdateFeedback(request, env, id)
  }

  return jsonErr('接口不存在', 404, 'NOT_FOUND')
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)

    if (url.pathname.startsWith('/api/')) {
      try {
        return await routeApi(request, env, url.pathname)
      } catch (err) {
        console.error('[api-error]', url.pathname, err instanceof Error ? err.message : 'unknown')
        return jsonErr('服务器内部错误，请稍后再试', 500, 'INTERNAL_ERROR')
      }
    }

    return env.ASSETS.fetch(request)
  }
}
