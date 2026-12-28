import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import type { RegistryPolicy } from '../preset-contract.ts'
import type { PresetsController, PresetsSnapshot } from './presets-state.ts'
import { roleDraft, summarizeRuns, type RoleDraft } from './collaboration-state.ts'
import { collaborationStrings } from './collaboration-strings.ts'
import { stringsFor } from './strings.ts'
import styles from './PresetsPage.module.css'

interface Props { controller: PresetsController; state: PresetsSnapshot }

export function PolicyEditor({ state, controller }: Props) {
  const { policy, busy, policyFailure: failure, policyDirty: dirty } = state
  const t = stringsFor(state.language)
  const tr = collaborationStrings(state.language)
  const prefix = useId()
  const error = useRef<HTMLParagraphElement>(null)
  const [selected, setSelected] = useState('')
  const [confirm, setConfirm] = useState(false)
  useEffect(() => { if (failure) error.current?.focus() }, [failure])
  const entries = state.list?.entries.filter(entry => !entry.error) ?? []
  const roles = [...new Set([...entries.map(entry => entry.id), ...Object.keys(policy?.roles ?? {})])]
  const id = roles.includes(selected) ? selected : roles[0] ?? ''
  const role = policy && Object.hasOwn(policy.roles, id) ? policy.roles[id] : roleDraft()
  const change = (patch: Partial<RoleDraft>) => {
    if (policy && id) controller.changePolicy({ ...policy, roles: { ...policy.roles, [id]: { ...role, ...patch } } })
  }
  const select = (key: 'depthPolicy' | 'delegationMode', options: (RegistryPolicy[typeof key])[]) => policy && (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={`${prefix}-${key}`}>{tr(key === 'depthPolicy' ? 'depth' : 'mode')}</label>
      <select className={styles.control} id={`${prefix}-${key}`} name={key} value={policy[key]} aria-describedby={`${prefix}-${key}-hint`}
        onChange={event => controller.changePolicy({ ...policy, [key]: event.currentTarget.value })}>
        {options.map(option => <option key={option} value={option}>{tr(option)}</option>)}
      </select>
      <p className={styles.hint} id={`${prefix}-${key}-hint`}>{tr(key === 'depthPolicy' ? 'depthHint' : 'modeHint')}</p>
    </div>
  )
  const toggle = (key: 'restrictTools' | 'budgetEnabled') => <label className={styles.toggleRow}>
    <input type="checkbox" name={key} checked={role[key]} onChange={event => change({ [key]: event.currentTarget.checked })} />
    {tr(key === 'restrictTools' ? 'only' : 'budget')}
  </label>
  const tools = (key: 'allowTools' | 'denyTools') => <div className={styles.field}>
    <label className={styles.label} htmlFor={`${prefix}-${key}`}>{tr(key === 'allowTools' ? 'allow' : 'deny')}</label>
    <textarea id={`${prefix}-${key}`} name={key} className={styles.control} value={role[key]} rows={3} spellCheck={false}
      aria-describedby={`${prefix}-tools`} onChange={event => change({ [key]: event.currentTarget.value })} />
  </div>
  const number = (key: 'maxRounds' | 'timeoutMs') => <div className={styles.field}>
    <label className={styles.label} htmlFor={`${prefix}-${key}`}>{tr(key === 'maxRounds' ? 'rounds' : 'timeout')}</label>
    <input id={`${prefix}-${key}`} name={key} className={styles.control} type="number" inputMode="numeric" min={1} max={2147483647} step={1}
      placeholder={key === 'maxRounds' ? entries.find(entry => entry.id === id)?.fields.maxRounds : undefined}
      aria-describedby={`${prefix}-budget`} value={role[key]} onChange={event => change({ [key]: event.currentTarget.value })} />
  </div>
  return <form className={styles.form} method="post" aria-label={tr('policy')} onSubmit={event => {
    event.preventDefault()
    if (dirty && !confirm) void controller.editPolicy(true)
  }}>
    {failure && <p role="alert" ref={error} tabIndex={-1} className={styles.errorSummary}>
      {failure.code === 'conflict' ? tr('conflict') : `${t.errorActionIncomplete} ${failure.error}`}
    </p>}
    {policy && <fieldset className={styles.policyGroup} disabled={busy || confirm}>
      <legend>{tr('policy')}</legend>
      <p className={styles.hint}>{tr('scope')}</p>
      {select('depthPolicy', ['host', 'relative', 'root'])}
      {select('delegationMode', ['smart', 'legacy', 'solo', 'parallel', 'panel', 'review', 'team', 'economy'])}
    </fieldset>}
    {policy && <fieldset className={styles.policyGroup} disabled={busy || confirm}>
      <legend>{tr('limits')}</legend>
      {!id ? <p className={styles.hint}>{t.emptyTitle}</p> : <>
        <div className={styles.field}>
          <label className={styles.label} htmlFor={`${prefix}-role`}>{tr('role')}</label>
          <select className={styles.control} id={`${prefix}-role`} name="role" value={id} onChange={event => setSelected(event.currentTarget.value)}>
            {roles.map(name => <option key={name} value={name}>{name}{entries.some(e => e.id === name) ? '' : ` (${tr('missing')})`}</option>)}
          </select>
        </div>
        <p id={`${prefix}-tools`} className={styles.hint}>{tr('toolHint')}</p>
        {toggle('restrictTools')}
        <div className={styles.columns}>
          {role.restrictTools && tools('allowTools')}
          {tools('denyTools')}
        </div>
        {toggle('budgetEnabled')}
        <p id={`${prefix}-budget`} className={styles.hint}>{tr('budgetHint')}</p>
        {role.budgetEnabled && <div className={styles.columns}>{number('maxRounds')}{number('timeoutMs')}</div>}
      </>}
    </fieldset>}
    <footer className={styles.formFooter}>
      <p className={styles.hint} role="status">{confirm ? t.discardRefreshText : busy ? (dirty ? t.saving : t.refreshing)
        : state.policySaved ? tr('saved') : dirty ? t.unsavedChanges : policy ? t.noChanges : ''}</p>
      <div className={styles.actions}>
        {confirm && <button type="button" className={styles.command} onClick={() => setConfirm(false)}>{t.cancel}</button>}
        <button type="button" className={styles.command} disabled={busy} onClick={() => {
          if (dirty && !confirm) setConfirm(true)
          else { setConfirm(false); void controller.editPolicy() }
        }}>{confirm ? t.discardChanges : t.refresh}</button>
        {!confirm && policy && <button type="submit" className={styles.command} data-primary disabled={busy || !dirty}>{tr('save')}</button>}
      </div>
    </footer>
  </form>
}

function metric(label: string, value: ReactNode) {
  return <div><dt>{label}</dt><dd>{value}</dd></div>
}

export function RunHistory({ state, controller }: Props) {
  const { workspaces, workspaceId, dashboard, runsLoading: loading, runsFailure: failure } = state
  const t = stringsFor(state.language)
  const tr = collaborationStrings(state.language)
  const id = useId()
  const [limit, setLimit] = useState(25)
  const runs = dashboard?.runs ?? []
  const totals = summarizeRuns(runs)
  const unavailable = tr('unavailable')
  const locale = state.language ?? 'zh'
  const format = new Intl.NumberFormat(locale, { maximumSignificantDigits: 12 })
  const value = (number?: number) => number == null ? unavailable : format.format(number)
  const sample = (data: { count: number; total: number }, all: number) => data.count ? `${value(data.total)} (${data.count}/${all})` : unavailable
  return <div className={styles.form}>
    <div className={styles.workspace}>
      <div className={styles.field}>
        <label className={styles.label} htmlFor={id}>{tr('workspace')}</label>
        <select id={id} className={styles.control} disabled={!workspaces?.length} value={workspaceId ?? ''} onChange={event => {
          setLimit(25)
          void controller.showRuns(event.currentTarget.value || undefined)
        }}>
          <option value="">{tr('select')}</option>
          {workspaces?.map(item => <option key={item.id} value={item.id}>{item.title || item.id}{workspaces.some(other => other.id !== item.id && other.title === item.title) ? ` · ${item.id}` : ''}</option>)}
        </select>
      </div>
      <button type="button" className={styles.command} disabled={loading} onClick={() => { void controller.showRuns(failure ? undefined : workspaceId) }}>{t.refresh}</button>
    </div>
    {loading && <p className={styles.status} role="status">{t.refreshing}</p>}
    {failure && <p className={styles.errorText} role="alert">
      {failure.code === 'workspace_unavailable' ? tr('restricted') : `${t.errorReadFailed} ${failure.error}`}
    </p>}
    {!loading && !failure && !workspaces?.length && <p className={styles.empty} role="status">{tr('none')}</p>}
    {dashboard && <>
      <p className={styles.status} role="status">{tr('collaboration')}: {dashboard.team || unavailable}</p>
      {!runs.length ? <p className={styles.empty} role="status">{tr('noRuns')}</p> : <>
        <section className={styles.field}>
          <h2 className={styles.rowTitle}>{tr('stats')}</h2>
          <p className={styles.hint}>{tr('samples')}</p>
          {Array.from(totals, ([role, row]) => <article className={styles.run} key={role}>
            <h3 className={styles.rowTitle}>{role}</h3>
            <dl className={styles.metrics}>
              {metric(tr('count'), row.count)}{metric(tr('completed'), row.completed)}
              {metric(tr('failed'), row.failed)}{metric(tr('cancelled'), row.cancelled)}
              {metric(tr('interrupted'), row.interrupted)}{metric(tr('resumed'), row.resumed)}
              {metric(tr('duration'), sample(row.durationMs, row.count))}
              {metric(tr('tokens'), sample(row.tokens, row.count))}
              {metric(tr('cost'), sample(row.costUsd, row.count))}
            </dl>
          </article>)}
        </section>
        <section className={styles.field}>
          <h2 className={styles.rowTitle}>{tr('history')} ({runs.length})</h2>
          {runs.slice(0, limit).map((run, index) => <details className={styles.run} key={`${workspaceId}:${run.agentId}:${run.startedAt}:${index}`}>
            <summary className={styles.runToggle}>
              <strong>{run.role}</strong> · {tr(run.status)}{run.resumed && ` · ${tr('resumed')}`} · {new Date(run.startedAt).toLocaleString(locale)}
            </summary>
            <dl className={styles.metrics}>
              {metric(tr('instance'), <code>{run.agentId}</code>)}
              {run.receiptId && metric(tr('receipt'), <code>{run.receiptId}</code>)}
              {metric(tr('duration'), value(run.durationMs))}
              {metric(tr('tokens'), value(run.tokens))}
              {metric(tr('cost'), value(run.costUsd))}
              {metric(tr('collaboration'), run.team || unavailable)}
            </dl>
            <p className={styles.status}>{tr('result')}: {run.result || unavailable}</p>
          </details>)}
          {limit < runs.length && <button type="button" className={styles.command} onClick={() => setLimit(limit + 25)}>{tr('more')}</button>}
        </section>
      </>}
    </>}
  </div>
}
