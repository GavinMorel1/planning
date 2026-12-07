import { useState } from 'react'
import { useStore } from '../lib/store'
import { useAuth } from '../lib/auth'
import { supabase } from '../lib/supabase'
import { CLAUDE_ENABLED, MODEL } from '../lib/claude'
import { Card, Eyebrow, Title, SubTabs, Btn, Input, Field, Grid, Row, Note, TextArea, Pill, Confirm } from '../components/ui'
import { DEFAULT_SETTINGS, DEFAULT_ROSTER, COPY } from '../data/defaults'
import { download } from '../lib/util'
import { lockApp } from '../lib/passcode'
import { DEFAULT_RATES } from '../lib/numbersCalc'
import { DEFAULT_JOURNEY } from '../lib/journey'
import PerformanceEditor from '../components/PerformanceEditor'

// Change the signed-in account's password (there is no email service, so no reset links).
function ChangePassword({ C }) {
  const [pw, setPw] = useState(''); const [pw2, setPw2] = useState(''); const [msg, setMsg] = useState(null); const [busy, setBusy] = useState(false)
  const save = async () => {
    setMsg(null)
    if (pw.length < 8) return setMsg({ ok: false, t: 'Use at least 8 characters.' })
    if (pw !== pw2) return setMsg({ ok: false, t: 'The two entries do not match.' })
    setBusy(true)
    const { error } = await supabase.auth.updateUser({ password: pw })
    setBusy(false)
    if (error) setMsg({ ok: false, t: error.message }); else { setMsg({ ok: true, t: 'Password changed. Use it next time you sign in.' }); setPw(''); setPw2('') }
  }
  return (
    <div style={{ marginTop: 14, paddingTop: 12, borderTop: `1px solid ${C.border}` }}>
      <div style={{ fontSize: 11, fontWeight: 700, color: C.t3, textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 6 }}>Change password</div>
      <Row gap={8}>
        <Input C={C} type="password" value={pw} onChange={setPw} placeholder="New password" autoComplete="new-password" style={{ maxWidth: 220 }} />
        <Input C={C} type="password" value={pw2} onChange={setPw2} placeholder="Repeat it" autoComplete="new-password" style={{ maxWidth: 220 }} />
        <Btn C={C} small primary disabled={busy || !pw} onClick={save}>{busy ? '…' : 'Save'}</Btn>
      </Row>
      {msg && <div style={{ fontSize: 12, marginTop: 6, color: msg.ok ? C.up : C.dn }}>{msg.t}</div>}
    </div>
  )
}
const rosterPhoto = (p) => { const src = p.photo || DEFAULT_ROSTER.find((d) => d.name === p.name)?.photo; return src ? (src.startsWith('data:') ? src : `${import.meta.env.BASE_URL || '/'}${src}`) : '' }
// Resize an uploaded headshot to a small PNG data URL (settings are stored as one JSON document)
async function shrinkImage(file, maxH) {
  const url = URL.createObjectURL(file)
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url })
    const k = Math.min(1, maxH / img.naturalHeight); const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k)
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return c.toDataURL('image/png')
  } finally { URL.revokeObjectURL(url) }
}
export default function Settings({ C, isDesktop, themeName, setThemeName }) {
  const { settings, updateSettings, mode, exportAll, importAll, families } = useStore()
  const { email, signOut, localMode } = useAuth()
  const [sub, setSub] = useState('performance')
  const year = new Date().getFullYear()

  return (
    <div>
      <Title C={C} isDesktop={isDesktop} sub="Shared by the whole team. Changes flow into every deck the next time it is generated.">Settings</Title>
      <SubTabs C={C} value={sub} onChange={setSub} tabs={[{ id: 'performance', label: 'Quarterly performance' }, { id: 'tax', label: 'Tax constants' }, { id: 'fees', label: 'Fee schedule' }, { id: 'roster', label: 'Team roster' }, { id: 'journey', label: 'Journey' }, { id: 'firm', label: 'Firm averages' }, { id: 'system', label: 'System' }]} />

      {sub === 'performance' && <PerformanceEditor C={C} settings={settings} updateSettings={updateSettings} />}

      {sub === 'tax' && (() => {
        const years = Object.keys(settings.tax || {}).sort()
        const [y, setY] = [settings._taxYear || years[years.length - 1] || String(year), (v) => updateSettings({ _taxYear: v })]
        const t = settings.tax?.[y] || {}
        const set = (k, v) => updateSettings((s) => ({ ...s, tax: { ...s.tax, [y]: { ...s.tax[y], [k]: v === '' ? '' : isNaN(Number(v)) ? v : Number(v) } } }))
        const fields = [['estateExemption', 'Estate exemption (per person)'], ['gstExemption', 'GST exemption'], ['annualExclusion', 'Annual gift exclusion'], ['estateTaxRate', 'Estate tax rate %'], ['topOrdinaryRate', 'Top ordinary rate %'], ['ltcgRate', 'Long-term capital gains rate %'], ['niit', 'NIIT %'], ['recaptureRate', 'Depreciation recapture %'], ['corporateRate', 'Corporate rate %'], ['qsbsCap', 'QSBS exclusion cap'], ['qofWindowDays', 'QOF window (days)'], ['exch1031IdDays', '1031 identification (days)'], ['exch1031CloseDays', '1031 close (days)'], ['charitableAgiFloorPct', 'Charitable AGI floor %'], ['charitableCashAgiLimitPct', 'Cash gift AGI limit %'], ['charitableApprecAgiLimitPct', 'Appreciated gift AGI limit %'], ['iraLimit', 'IRA limit'], ['k401Limit', '401(k) limit']]
        return (
          <Card C={C}>
            <Row style={{ justifyContent: 'space-between', marginBottom: 12 }}>
              <Row><Eyebrow C={C} style={{ marginBottom: 0 }}>Tax year</Eyebrow>{years.map((yy) => <Btn key={yy} C={C} small primary={yy === y} onClick={() => setY(yy)}>{yy}</Btn>)}<Btn C={C} small ghost onClick={() => { const ny = String(Number(years[years.length - 1] || year) + 1); updateSettings((s) => ({ ...s, tax: { ...s.tax, [ny]: { ...s.tax[years[years.length - 1]], note: `Copied from ${years[years.length - 1]}. Verify.` } }, _taxYear: ny })) }}>+ Next year</Btn></Row>
            </Row>
            <Note C={C} tone="warn" style={{ marginBottom: 12 }}>{t.note || 'Verify with the tax team each January and after any legislation.'}</Note>
            <Grid cols={isDesktop ? 3 : 1} gap={10}>{fields.map(([k, l]) => <Field key={k} C={C} label={l}><Input C={C} value={t[k]} onChange={(v) => set(k, v)} /></Field>)}</Grid>
            <Field C={C} label="Note" style={{ marginTop: 10 }}><Input C={C} value={t.note} onChange={(v) => set('note', v)} /></Field>
          </Card>
        )
      })()}

      {sub === 'fees' && (() => {
        const fs = settings.feeSchedule || DEFAULT_SETTINGS.feeSchedule
        const set = (path, v) => updateSettings((s) => { const next = structuredClone(s.feeSchedule || DEFAULT_SETTINGS.feeSchedule); const ks = path.split('.'); let o = next; for (let i = 0; i < ks.length - 1; i++) o = o[ks[i]]; o[ks[ks.length - 1]] = isNaN(Number(v)) ? v : Number(v); return { ...s, feeSchedule: next } })
        return (
          <Grid cols={isDesktop ? 2 : 1} gap={14}>
            <Card C={C}>
              <Eyebrow C={C}>Family Capital Architecture</Eyebrow>
              <Grid cols={3} gap={10}>
                <Field C={C} label="Gap Analysis bps"><Input C={C} value={fs.gapAnalysis.bps} onChange={(v) => set('gapAnalysis.bps', v)} /></Field>
                <Field C={C} label="Min"><Input C={C} value={fs.gapAnalysis.min} onChange={(v) => set('gapAnalysis.min', v)} /></Field>
                <Field C={C} label="Max"><Input C={C} value={fs.gapAnalysis.max} onChange={(v) => set('gapAnalysis.max', v)} /></Field>
                <Field C={C} label="Blueprint Y1 bps"><Input C={C} value={fs.blueprintYear1.bps} onChange={(v) => set('blueprintYear1.bps', v)} /></Field>
                <Field C={C} label="Min / mo"><Input C={C} value={fs.blueprintYear1.minMo} onChange={(v) => set('blueprintYear1.minMo', v)} /></Field>
                <Field C={C} label="Max / mo"><Input C={C} value={fs.blueprintYear1.maxMo} onChange={(v) => set('blueprintYear1.maxMo', v)} /></Field>
                <Field C={C} label="Blueprint Y2+ bps"><Input C={C} value={fs.blueprintYear2.bps} onChange={(v) => set('blueprintYear2.bps', v)} /></Field>
                <Field C={C} label="Min / mo"><Input C={C} value={fs.blueprintYear2.minMo} onChange={(v) => set('blueprintYear2.minMo', v)} /></Field>
                <Field C={C} label="Max / mo"><Input C={C} value={fs.blueprintYear2.maxMo} onChange={(v) => set('blueprintYear2.maxMo', v)} /></Field>
              </Grid>
              <Field C={C} label="Compliance note (printed on fee slides)" style={{ marginTop: 10 }}><Input C={C} value={fs.note} onChange={(v) => set('note', v)} /></Field>
            </Card>
            <Card C={C}>
              <Eyebrow C={C}>Investment management (AUM)</Eyebrow>
              {fs.aum.map((t, i) => (
                <Grid key={i} cols={2} gap={10} style={{ marginBottom: 8 }}>
                  <Field C={C} label={`Tier ${i + 1} up to`}><Input C={C} value={t.upTo === Infinity || t.upTo == null ? '' : t.upTo} onChange={(v) => set(`aum.${i}.upTo`, v === '' ? Infinity : v)} placeholder="∞" /></Field>
                  <Field C={C} label="Annual rate %"><Input C={C} value={t.rate} onChange={(v) => set(`aum.${i}.rate`, v)} /></Field>
                </Grid>
              ))}
            </Card>
          </Grid>
        )
      })()}

      {sub === 'roster' && (
        <Card C={C}>
          <Row style={{ justifyContent: 'space-between', marginBottom: 10 }}><Eyebrow C={C} style={{ marginBottom: 0 }}>Your Team & Advocates</Eyebrow><Row gap={8}><Confirm C={C} onConfirm={() => updateSettings((s) => ({ ...s, roster: DEFAULT_ROSTER.map((r) => ({ ...r })) }))}>Use the current default team</Confirm><Btn C={C} small onClick={() => updateSettings((s) => ({ ...s, roster: [...s.roster, { name: '', title: '' }] }))}>+ Add person</Btn></Row></Row>
          <div style={{ fontSize: 12, color: C.t3, marginBottom: 10 }}>Four per slide, in this order. Headshots print on the team slides of both decks; the shipped photos are used unless you upload a replacement (PNG with a soft or transparent edge looks best).</div>
          {(settings.roster || []).map((p, i) => (
            <div key={i} style={{ display: 'grid', gridTemplateColumns: isDesktop ? 'auto 1fr 1.4fr auto auto auto' : '1fr 1fr', gap: 8, alignItems: 'end', padding: '8px 0', borderTop: `1px solid ${C.border}` }}>
              <img src={rosterPhoto(p)} alt="" style={{ width: 44, height: 54, objectFit: 'contain', borderRadius: 8, background: C.surface, border: `1px solid ${C.border}` }} />
              <Field C={C} label="Name"><Input C={C} value={p.name} onChange={(v) => updateSettings((s) => ({ ...s, roster: s.roster.map((x, k) => k === i ? { ...x, name: v } : x) }))} /></Field>
              <Field C={C} label="Title"><Input C={C} value={p.title} onChange={(v) => updateSettings((s) => ({ ...s, roster: s.roster.map((x, k) => k === i ? { ...x, title: v } : x) }))} /></Field>
              <label style={{ fontSize: 12, fontWeight: 700, color: C.t2, cursor: 'pointer', padding: '6px 10px', border: `1px solid ${C.border}`, borderRadius: 10, whiteSpace: 'nowrap' }}>Photo…<input type="file" accept="image/*" style={{ display: 'none' }} onChange={async (e) => { const file = e.target.files?.[0]; if (!file) return; const data = await shrinkImage(file, 480); updateSettings((s) => ({ ...s, roster: s.roster.map((x, k) => k === i ? { ...x, photo: data } : x) })) }} /></label>
              <Btn C={C} small ghost disabled={i === 0} onClick={() => updateSettings((s) => { const r = [...s.roster]; [r[i - 1], r[i]] = [r[i], r[i - 1]]; return { ...s, roster: r } })}>↑</Btn>
              <Btn C={C} small ghost onClick={() => updateSettings((s) => ({ ...s, roster: s.roster.filter((_, k) => k !== i) }))}>×</Btn>
            </div>
          ))}
        </Card>
      )}

      {sub === 'firm' && (
        <Card C={C} style={{ marginBottom: 14 }}>
          <Eyebrow C={C}>"What the Numbers Reveal" calculator · constants</Eyebrow>
          <div style={{ fontSize: 12, color: C.t3, marginBottom: 10 }}>The eight sections on the Assessment tab use these. Enter percentages as plain numbers (12.67 means 12.67%). Changing one updates every family's calculation and the slide.</div>
          <Grid cols={isDesktop ? 4 : 2} gap={8}>
            {[['generosityMult', '1 · Generosity multiplier (4.22 = 422%)'], ['incomeTaxPct', '2 · Income taxes % decrease'], ['capGainsPct', '3 · Capital gains % decrease'], ['capGainsTaxRatePct', '3 · Capital gains tax rate %'],
              ['estateTaxPct', '4 · Estate taxes % decrease'], ['estateTaxRatePct', '4 · Estate tax rate %'], ['exemption', '4 · Estate exemption $ (married)'], ['lifetimePct', '5 · Inheritance moved %'],
              ['failure1Pct', '6 · Failure after 1st generation %'], ['failure3Pct', '7 · Failure in 3rd generation %'], ['growthRatePct', '8 · Extra performance % per year'], ['defaultLifeExpectancy', 'Default life expectancy']].map(([k, label]) => (
              <Field key={k} C={C} label={label}><Input C={C} value={(settings.numbersCalc || DEFAULT_RATES)[k] ?? ''} onChange={(x) => updateSettings((st) => ({ ...st, numbersCalc: { ...DEFAULT_RATES, ...(st.numbersCalc || {}), [k]: x === '' ? '' : Number(x) || 0 } }))} /></Field>
            ))}
          </Grid>
          <div style={{ fontSize: 11.5, color: C.t4, marginTop: 8 }}>A single person's estate exemption is half the married figure. Defaults: under-$5M deck prints sections 1, 5, 6, 8; $5M+ prints 1, 4, 5, 6, 8 (each family can change its ticks).</div>
        </Card>
      )}
      {sub === 'firm' && (
        <Card C={C} style={{ marginBottom: 14 }}>
          <Eyebrow C={C}>Cash-flow report · compliance disclosure</Eyebrow>
          <div style={{ fontSize: 12, color: C.t3, marginBottom: 10 }}>Printed on the last page of every PDF and PowerPoint exported from the Cashflow tab's Reports sub-tab, and on the cash-flow slides in the Gap Analysis deck. Leave it matching the default unless Compliance has approved different wording.</div>
          <TextArea C={C} rows={7} value={settings.copy?.cashflowDisclosure ?? COPY.hypothetical} onChange={(v) => updateSettings((st) => ({ ...st, copy: { ...(st.copy || {}), cashflowDisclosure: v } }))} />
          <Row style={{ marginTop: 8 }}><Btn C={C} small ghost onClick={() => updateSettings((st) => { const copy = { ...(st.copy || {}) }; delete copy.cashflowDisclosure; return { ...st, copy } })}>Restore default wording</Btn></Row>
        </Card>
      )}

      {sub === 'journey' && (
        <Card C={C}>
          <Eyebrow C={C}>Desk journey · stages</Eyebrow>
          <div style={{ fontSize: 12, color: C.t3, marginBottom: 10 }}>The stage names shown on the Desk trail. A stage finishes when every Work task in the listed steps is done. A stage with no tasks (Intake, interviews) is marked complete by hand on the Desk. Step names must match the project names in the family's Work tab (one per line); "Workflows" are workflow ids (gap, gapblueprint, survey, design).</div>
          {(settings.journey || DEFAULT_JOURNEY).map((st, i, all) => {
            const upd = (patch) => updateSettings((x) => ({ ...x, journey: (x.journey || DEFAULT_JOURNEY).map((y, k) => (k === i ? { ...y, ...patch } : y)) }))
            return (
              <Grid key={st.id} cols={isDesktop ? 3 : 1} gap={8} style={{ padding: '8px 0', borderTop: `1px solid ${C.border}` }}>
                <Field C={C} label={`Stage ${String(i + 1).padStart(2, '0')} name`}><Input C={C} value={st.name} onChange={(v) => upd({ name: v })} /></Field>
                <Field C={C} label="Work steps that complete it (one per line)"><TextArea C={C} rows={2} value={(st.steps || []).join('\n')} onChange={(v) => upd({ steps: v.split('\n').map((x) => x.trim()).filter(Boolean) })} /></Field>
                <Field C={C} label="Workflows (comma separated)"><Input C={C} value={(st.workflows || []).join(', ')} onChange={(v) => upd({ workflows: v.split(',').map((x) => x.trim()).filter(Boolean) })} /></Field>
              </Grid>
            )
          })}
          <Row style={{ marginTop: 10 }}><Btn C={C} small ghost onClick={() => updateSettings((x) => ({ ...x, journey: DEFAULT_JOURNEY }))}>Reset to the 11 standard stages</Btn></Row>
        </Card>
      )}

      {sub === 'system' && (
        <Grid cols={isDesktop ? 2 : 1} gap={14}>
          <Card C={C}>
            <Eyebrow C={C}>Account & appearance</Eyebrow>
            <div style={{ fontSize: 12.5, color: C.t3, marginBottom: 10 }}>{localMode ? 'Local mode: no login, data lives in this browser only.' : `Signed in as ${email}`}</div>
            <Row>{['dark', 'light'].map((t) => <Btn key={t} C={C} small primary={themeName === t} onClick={() => setThemeName(t)}>{t === 'dark' ? 'Dark' : 'Light'}</Btn>)}{!localMode && <Btn C={C} small ghost onClick={signOut}>Sign out</Btn>}<Btn C={C} small danger onClick={lockApp}>Lock app</Btn></Row>
            <div style={{ fontSize: 11, color: C.t4, marginTop: 8 }}>Lock app forgets the team passcode on this device.</div>
            {!localMode && <ChangePassword C={C} />}
          </Card>
          <Card C={C}>
            <Eyebrow C={C}>Integrations</Eyebrow>
            {[['Data storage', mode === 'local' ? 'Local browser (set VITE_SUPABASE_URL / ANON_KEY to share)' : 'Supabase · shared', mode !== 'local'], ['Claude', CLAUDE_ENABLED ? `Connected via Worker · ${MODEL}` : 'Not configured (set VITE_PROXY_URL)', CLAUDE_ENABLED], ['eMoney', 'Manual export upload (Documents › eMoney Reports)', true]].map(([l, v, ok]) => (
              <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '7px 0', borderTop: `1px solid ${C.border}`, fontSize: 12.5 }}>
                <span style={{ width: 8, height: 8, borderRadius: 4, background: ok ? C.up : C.warn }} /><b style={{ color: C.t1, width: 100 }}>{l}</b><span style={{ color: C.t3 }}>{v}</span>
              </div>
            ))}
            <div style={{ fontSize: 11.5, color: C.t4, marginTop: 10 }}>Setup instructions: docs/SETUP.md in the repository.</div>
          </Card>
          <Card C={C}>
            <Eyebrow C={C}>Backup</Eyebrow>
            <div style={{ fontSize: 12.5, color: C.t3, marginBottom: 10 }}>Export every family and setting as one JSON file (documents themselves are not included). Import restores it.</div>
            <Row>
              <Btn C={C} onClick={() => download(exportAll(), `paradiem-planning-${new Date().toISOString().slice(0, 10)}.json`)}>Export JSON</Btn>
              <label style={{ display: 'inline-block' }}><span style={{ padding: '9px 16px', borderRadius: 10, fontSize: 13, fontWeight: 700, border: `1px solid ${C.border}`, cursor: 'pointer', color: C.t1 }}>Import JSON</span><input type="file" accept="application/json" style={{ display: 'none' }} onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; if (!confirm(`Replace ${families.length} families with the contents of ${f.name}?`)) return; try { importAll(await f.text()) } catch (err) { alert(err.message) } }} /></label>
            </Row>
          </Card>
          <Card C={C}>
            <Eyebrow C={C}>Reset</Eyebrow>
            <div style={{ fontSize: 12.5, color: C.t3, marginBottom: 10 }}>Restore roster, performance, tax constants, fee schedule and tool-rule edits to the shipped defaults. Families are untouched.</div>
            <Confirm C={C} label="Reset settings to defaults" onConfirm={() => updateSettings(() => DEFAULT_SETTINGS)} />
          </Card>
        </Grid>
      )}
    </div>
  )
}
