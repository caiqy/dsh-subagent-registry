import type { Context } from '@deepseek-ai/cordis'

type Runtime = { model?: string; thinking?: string }
interface Resolver {
  listProviders?(): readonly { id: string }[]
  resolveModelInfo?(provider: string, id: string, signal: AbortSignal): Promise<{ reasoning?: { efforts: { id: string }[] } }>
}

// Never include an adapter exception, URL or arbitrary profile text in a tool result.
export function routeLabel(model?: string): string {
  if (!model) return 'inherited'
  return model.length <= 160 && /^[\w.-]+(?:\/[\w.+:-]+)*$/.test(model) ? model : 'not disclosed'
}

/** Ask the execution adapter, not the native delegation picker or a model catalog. */
export async function inspectRoute(ctx: Context, { model, thinking }: Runtime, signal: AbortSignal): Promise<{ status: string; error?: string }> {
  signal.throwIfAborted()
  if (!model) return { status: 'inherited' }
  const slash = model.indexOf('/')
  const provider = (slash < 0 ? model : model.slice(0, slash)).trim()
  const id = slash < 0 ? undefined : model.slice(slash + 1).trim()
  if (!provider || id === '') return { status: 'invalid', error: 'Invalid provider/model route' }
  const label = routeLabel(model)
  try {
    const llm = ctx.get?.('llm') as Resolver | undefined
    if (llm?.listProviders && !llm.listProviders().some(p => p.id === provider)) {
      return { status: 'missing-provider', error: `No registered provider for ${label}; check the provider and role settings` }
    }
    if (!id) return { status: 'inherited-model' }
    if (!llm?.resolveModelInfo) return { status: 'unchecked' }
    const info = await llm.resolveModelInfo(provider, id, signal)
    signal.throwIfAborted()
    if (!info) return { status: 'unresolved', error: `Unavailable model: ${label}` }
    if (thinking && !info.reasoning?.efforts.some(effort => effort.id === thinking)) {
      return { status: 'unsupported-effort', error: `Model ${label} does not support reasoning effort ${thinking}; check role or workspace overrides` }
    }
    return { status: 'resolved' }
  } catch {
    signal.throwIfAborted()
    return { status: 'unresolved', error: `No route resolved for ${label}; check provider configuration and model ID` }
  }
}

export async function checkRoute(ctx: Context, runtime: Runtime, signal: AbortSignal): Promise<void> {
  const result = await inspectRoute(ctx, runtime, signal)
  if (result.error) throw new Error(result.error)
}
