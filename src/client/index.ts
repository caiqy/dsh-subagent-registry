import { createElement } from 'react'
import type { Context } from '@deepseek-ai/cordis'
import type { MainPanelId } from '@deepseek-ai/dsh-client-ui-layout/client'
import type {} from '@deepseek-ai/dsh-client-ui-sidebar/client'
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client'
import type { ConnectionHandle } from '@deepseek-ai/dsh-client-connection/client'
import type {} from '@deepseek-ai/dsh-api-remotes/client'
import { PRESETS_CHANNEL, PRESETS_ENDPOINT_PREFIX, type PresetReply, type PresetsEndpoint } from '../preset-contract.ts'
import { PresetsPage } from './PresetsPage.tsx'
import { PresetsController, type CatalogRpc, type PresetsClient } from './presets-state.ts'

// Supplied by build-client.mjs inside the ModuleLoader factory, never a global stylesheet.
declare const __PRESETS_CSS__: string
export const PANEL_ID = 'subagent-presets' as MainPanelId
export const PANEL_LABEL = '子智能体'
// Requiring either spelling of the session service would block some hosts from mounting.
export const inject = ['slots', 'layout', 'connection', 'remote']

function requestCatalog(ctx: Context) {
  // 0.4 changed Cordis keys to colon notation; 0.3 moved the RPC out of session.
  const models = (ctx.get('remote:models') ?? ctx.get('remote.models')) as { catalog?: CatalogRpc } | undefined
  if (typeof models?.catalog === 'function') return models.catalog()
  const session = (ctx.get('remote:session') ?? ctx.get('remote.session')) as { modelCatalog?: CatalogRpc } | undefined
  if (typeof session?.modelCatalog === 'function') return session.modelCatalog()
  throw new Error('Model catalog service unavailable')
}

export function SubagentIcon({ size }: { size?: number }) {
  const edge = typeof size === 'number' && size > 0 ? size : 16
  return createElement(
    'svg',
    {
      width: edge,
      height: edge,
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: 1.8,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
      'aria-hidden': 'true',
    },
    createElement('circle', { cx: 6.5, cy: 5, r: 2 }),
    createElement('path', { d: 'M6.5 7v12' }),
    createElement('path', { d: 'M6.5 11c3.5 0 3.5-4.5 7-4.5' }),
    createElement('path', { d: 'M6.5 11c3.5 0 3.5 4.5 7 4.5' }),
    createElement('circle', { cx: 16.5, cy: 6.5, r: 2 }),
    createElement('circle', { cx: 16.5, cy: 15.5, r: 2 }),
  )
}

export function apply(ctx: Context & { readonly connection: ConnectionHandle }): void {
  const client: PresetsClient = {
    async call<T>(endpoint: PresetsEndpoint, payload: unknown): Promise<PresetReply<T>> {
      const result = await ctx.connection.rpc.call(PRESETS_CHANNEL, `${PRESETS_ENDPOINT_PREFIX}${endpoint}`, payload)
      if (!result.ok) throw new Error(result.error.message)
      return result.value as PresetReply<T>
    },
    async models() {
      const result = await requestCatalog(ctx)
      if (!result.ok) throw new Error(result.error.message)
      return result.value
    },
  }
  const controller = new PresetsController(client)
  ctx.effect(() => {
    const style = document.createElement('style')
    style.dataset.plugin = '@aiwayds/dsh-subagent-registry'
    style.textContent = __PRESETS_CSS__
    document.head.append(style)
    return () => { style.remove(); controller.dispose() }
  }, 'subagent-presets: style and controller')
  ctx.slots.inject('main', () => ctx.slots.register({
    name: 'main', key: PANEL_ID, inject: () => ({ controller }),
  }, PresetsPage))
  ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
    name: 'sidebar.panellist', id: PANEL_ID, label: PANEL_LABEL, order: 50,
  }, SubagentIcon))
}
