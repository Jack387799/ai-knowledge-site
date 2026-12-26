import type { Env } from '../types'
import { jsonErr, jsonOk, readJsonBody } from '../types'
import { requireUser } from '../lib/auth'

const PLAN_STATUSES = new Set(['todo', 'doing', 'done'])

export async function handleGetPlans(request: Request, env: Env): Promise<Response> {
  const auth = await requireUser(request, env)
  if ('response' in auth) return auth.response

  const res = await env.DB.prepare(
    `SELECT id, course, title, target_date, status, created_at, updated_at
     FROM study_plans WHERE user_id = ? ORDER BY updated_at DESC`
  )
    .bind(auth.user.id)
    .all()
  return jsonOk({ items: res.results ?? [] })
}

export async function handleCreatePlan(request: Request, env: Env): Promise<Response> {
  const auth = await requireUser(request, env)
  if ('response' in auth) return auth.response

  const body = await readJsonBody<{
    course?: unknown
    title?: unknown
    targetDate?: unknown
  }>(request)
  if (!body) return jsonErr('请求格式无效', 400, 'INVALID_JSON')

  const course = typeof body.course === 'string' ? body.course.trim().slice(0, 40) : '通用学习'
  const title = typeof body.title === 'string' ? body.title.trim().slice(0, 120) : ''
  const targetDate = typeof body.targetDate === 'string' ? body.targetDate.trim().slice(0, 20) : ''
  if (!title) return jsonErr('请输入学习任务名称', 400, 'TITLE_REQUIRED')

  const id = crypto.randomUUID()
  const nowIso = new Date().toISOString()
  await env.DB.prepare(
    `INSERT INTO study_plans (id, user_id, course, title, target_date, status, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, 'todo', ?, ?)`
  )
    .bind(id, auth.user.id, course || '通用学习', title, targetDate, nowIso, nowIso)
    .run()

  return jsonOk(
    {
      item: {
        id,
        course: course || '通用学习',
        title,
        target_date: targetDate,
        status: 'todo',
        created_at: nowIso,
        updated_at: nowIso
      }
    },
    201
  )
}

export async function handleUpdatePlan(
  request: Request,
  env: Env,
  planId: string
): Promise<Response> {
  const auth = await requireUser(request, env)
  if ('response' in auth) return auth.response

  const body = await readJsonBody<{ status?: unknown; title?: unknown }>(request)
  if (!body) return jsonErr('请求格式无效', 400, 'INVALID_JSON')

  const status = typeof body.status === 'string' ? body.status.trim() : ''
  if (status && !PLAN_STATUSES.has(status)) {
    return jsonErr('无效的任务状态', 400, 'INVALID_STATUS')
  }

  const existing = await env.DB.prepare(
    'SELECT id, title, status FROM study_plans WHERE id = ? AND user_id = ? LIMIT 1'
  )
    .bind(planId, auth.user.id)
    .first<{ id: string; title: string; status: string }>()
  if (!existing) return jsonErr('未找到该学习任务或无权修改', 404, 'NOT_FOUND')

  const nextTitle =
    typeof body.title === 'string' && body.title.trim()
      ? body.title.trim().slice(0, 120)
      : existing.title
  const nextStatus = status || existing.status
  const nowIso = new Date().toISOString()

  await env.DB.prepare(
    'UPDATE study_plans SET title = ?, status = ?, updated_at = ? WHERE id = ? AND user_id = ?'
  )
    .bind(nextTitle, nextStatus, nowIso, planId, auth.user.id)
    .run()

  return jsonOk({ id: planId, title: nextTitle, status: nextStatus, updated_at: nowIso })
}

export async function handleDeletePlan(
  request: Request,
  env: Env,
  planId: string
): Promise<Response> {
  const auth = await requireUser(request, env)
  if ('response' in auth) return auth.response

  const res = await env.DB.prepare('DELETE FROM study_plans WHERE id = ? AND user_id = ?')
    .bind(planId, auth.user.id)
    .run()
  if ((res.meta?.changes ?? 0) === 0) {
    return jsonErr('未找到该学习任务或无权删除', 404, 'NOT_FOUND')
  }
  return jsonOk({ deleted: true })
}

export async function handleGetExperiments(request: Request, env: Env): Promise<Response> {
  const auth = await requireUser(request, env)
  if ('response' in auth) return auth.response

  const res = await env.DB.prepare(
    `SELECT id, experiment_key, title, params_json, notes, is_completed, created_at, updated_at
     FROM math_experiments WHERE user_id = ? ORDER BY updated_at DESC`
  )
    .bind(auth.user.id)
    .all()
  return jsonOk({ items: res.results ?? [] })
}

export async function handleSaveExperiment(request: Request, env: Env): Promise<Response> {
  const auth = await requireUser(request, env)
  if ('response' in auth) return auth.response

  const body = await readJsonBody<{
    experimentKey?: unknown
    title?: unknown
    paramsJson?: unknown
    notes?: unknown
    isCompleted?: unknown
  }>(request)
  if (!body) return jsonErr('请求格式无效', 400, 'INVALID_JSON')

  const experimentKey =
    typeof body.experimentKey === 'string' ? body.experimentKey.trim().slice(0, 40) : ''
  const title = typeof body.title === 'string' ? body.title.trim().slice(0, 80) : ''
  const paramsJson = typeof body.paramsJson === 'string' ? body.paramsJson.slice(0, 2000) : '{}'
  const notes = typeof body.notes === 'string' ? body.notes.trim().slice(0, 1000) : ''
  const isCompleted = body.isCompleted ? 1 : 0

  if (!experimentKey || !title) {
    return jsonErr('实验标识与标题不能为空', 400, 'INVALID_EXPERIMENT')
  }

  try {
    JSON.parse(paramsJson)
  } catch {
    return jsonErr('实验参数 JSON 格式无效', 400, 'INVALID_PARAMS')
  }

  const id = crypto.randomUUID()
  const nowIso = new Date().toISOString()
  await env.DB.prepare(
    `INSERT INTO math_experiments (id, user_id, experiment_key, title, params_json, notes, is_completed, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  )
    .bind(id, auth.user.id, experimentKey, title, paramsJson, notes, isCompleted, nowIso, nowIso)
    .run()

  return jsonOk(
    {
      item: {
        id,
        experiment_key: experimentKey,
        title,
        params_json: paramsJson,
        notes,
        is_completed: isCompleted,
        created_at: nowIso,
        updated_at: nowIso
      }
    },
    201
  )
}

export async function handleDeleteExperiment(
  request: Request,
  env: Env,
  expId: string
): Promise<Response> {
  const auth = await requireUser(request, env)
  if ('response' in auth) return auth.response

  const res = await env.DB.prepare('DELETE FROM math_experiments WHERE id = ? AND user_id = ?')
    .bind(expId, auth.user.id)
    .run()
  if ((res.meta?.changes ?? 0) === 0) {
    return jsonErr('未找到该实验记录或无权删除', 404, 'NOT_FOUND')
  }
  return jsonOk({ deleted: true })
}
