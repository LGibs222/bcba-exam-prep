import { useEffect, useState } from 'react'

// Per-concept media for the lesson player: a teaching diagram, a case photo,
// or both. Keyed `${module name}::${concept title}`. A concept with no entry
// shows its text only; nothing decorative is added.
//
// Each entry:
//   Diagram   component taking { step, focus }
//   steps     one value per beat (screen) of the concept: how far the diagram
//             is built on that screen, or null to hide it there
//   focus     optional, per beat: indexes to emphasize (the rest dim)
//   finalStep the fully built state, used by the one-page view
//   caption   optional line under the diagram
// Every label is taken from the concept's own verified text. Bars are used
// only where the text gives real quantities.

function useNarrow() {
  const q = '(max-width: 640px)'
  const [n, setN] = useState(() => typeof matchMedia !== 'undefined' && matchMedia(q).matches)
  useEffect(() => {
    const m = matchMedia(q), fn = e => setN(e.matches)
    m.addEventListener('change', fn); return () => m.removeEventListener('change', fn)
  }, [])
  return n
}

// Mounts at step 0 and moves to the requested step on the next frame, so a
// diagram animates in the first time it appears as well as between screens.
export function DiagramHost({ media, step, focus }) {
  const [s, setS] = useState(0)
  useEffect(() => { const id = requestAnimationFrame(() => setS(step)); return () => cancelAnimationFrame(id) }, [step])
  const D = media.Diagram
  return (
    <div className="lp-diawrap">
      <D step={s} focus={focus} />
      {media.caption && <p className="lp-diacap">{media.caption}</p>}
    </div>
  )
}

// ── generic diagrams ────────────────────────────────────────────────────────
// Ordered sequence: numbered items revealed left to right.
const seq = (items, axis) => function Sequence({ step, focus }) {
  return (
    <div className="lp-seq" style={{ '--n': items.length }} role="img" aria-label={items.map((it, i) => `${i + 1}. ${it[0]}`).join('. ')}>
      {items.map(([t, s], i) => (
        <div key={i} className={'lp-seq-i' + (i < step ? ' on' : '') + (focus && !focus.includes(i) ? ' dim' : '')} style={{ transitionDelay: `${i * 90}ms` }}>
          <b>{String(i + 1).padStart(2, '0')}</b><span className="t">{t}</span>{s && <span className="s">{s}</span>}
        </div>
      ))}
      {axis && <div className={'lp-axis' + (step >= items.length ? ' on' : '')}><span>{axis[0]}</span><i /><span>{axis[1]}</span></div>}
    </div>
  )
}

// Side-by-side comparison: step n shows n columns, one more shows the rule.
const cmp = (cols, rule) => function Compare({ step }) {
  return (
    <div className="lp-cmp" style={{ '--n': cols.length }} role="img" aria-label={cols.map(c => `${c[0]}: ${c[1].join('; ')}`).join('. ')}>
      {cols.map(([title, points, tag], i) => (
        <div key={i} className={'lp-cmp-c' + (i < step ? ' on' : '')} style={{ transitionDelay: `${i * 120}ms` }}>
          {tag && <span className="tag">{tag}</span>}
          <h4>{title}</h4>
          <ul>{points.map((p, k) => <li key={k}>{p}</li>)}</ul>
        </div>
      ))}
      {rule && <p className={'lp-rule' + (step > cols.length ? ' on' : '')}>{rule}</p>}
    </div>
  )
}

// Proportional bars, for quantities the text states.
const bars = (rows, rule) => function Bars({ step, focus }) {
  const max = Math.max(...rows.map(r => r[2]))
  return (
    <div className="lp-bars" role="img" aria-label={rows.map(r => `${r[0]}: ${r[3]}`).join('. ')}>
      {rows.map(([t, s, v, label], i) => (
        <div key={i} className={'lp-bar' + (i < step ? ' on' : '') + (focus && !focus.includes(i) ? ' dim' : '')} style={{ transitionDelay: `${i * 110}ms` }}>
          <div className="lab"><b>{t}</b>{s && <span>{s}</span>}</div>
          <div className="trk"><i style={{ width: i < step ? `${(v / max) * 100}%` : 0, transitionDelay: `${i * 110}ms` }} /><em>{label}</em></div>
        </div>
      ))}
      {rule && <p className={'lp-rule' + (step > rows.length ? ' on' : '')}>{rule}</p>}
    </div>
  )
}

const base = import.meta.env.BASE_URL
void base, seq, cmp, bars

// Module-name constants go here, one per module that has media:
//   const LAW = 'Special Education Law & Policy'

export const LESSON_MEDIA = {
}

export const mediaFor = (domain, title) => LESSON_MEDIA[`${domain}::${title}`] || null
