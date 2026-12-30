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
// Ordered sequence: numbered items revealed left to right. Pass plain = true
// for a parallel set with no inherent order (items are not numbered).
const seq = (items, axis, plain) => function Sequence({ step, focus }) {
  return (
    <div className="lp-seq" style={{ '--n': items.length }} role="img" aria-label={items.map((it, i) => `${i + 1}. ${it[0]}`).join('. ')}>
      {items.map(([t, s], i) => (
        <div key={i} className={'lp-seq-i' + (i < step ? ' on' : '') + (focus && !focus.includes(i) ? ' dim' : '')} style={{ transitionDelay: `${i * 90}ms` }}>
          {!plain && <b>{String(i + 1).padStart(2, '0')}</b>}<span className="t">{t}</span>{s && <span className="s">{s}</span>}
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

const FOUND = 'Behaviorism and Philosophical Foundations'
const CP = 'Concepts and Principles'
const MEAS = 'Measurement, Data Display, and Interpretation'
const EXP = 'Experimental Design'
const ETH = 'Ethical and Professional Issues'
const ASSESS = 'Behavior Assessment'
const BCP = 'Behavior-Change Procedures'
const SEL = 'Selecting and Implementing Interventions'
const SUP = 'Personnel Supervision and Management'

export const LESSON_MEDIA = {
  [`${FOUND}::The Goals of Behavior Analysis: Description, Prediction, Control`]: {
    Diagram: seq([
      ['Description', 'Accurate measurement of behavior'],
      ['Prediction', 'Forecasting behavior from identified conditions'],
      ['Control', 'Manipulating variables to show functional relationships'],
    ]),
    steps: [3, 3, null], focus: [null, [1, 2], null], finalStep: 3,
  },
  [`${CP}::Motivating Operations vs. Discriminative Stimuli: A Critical Distinction`]: {
    Diagram: cmp([
      ['Motivating operation', ['Alters the value of reinforcers', 'Alters the frequency of behavior that produced them', 'Food deprivation increases the value of food']],
      ['Discriminative stimulus', ['Signals the availability of reinforcement', "Does not change the reinforcer's value", 'A lunchroom sign signals that food is available']],
    ]),
    steps: [1, 2, 2, 2, 2], finalStep: 2,
  },
  [`${MEAS}::Continuous vs. Discontinuous Measurement: Choosing the Right Tool`]: {
    Diagram: cmp([
      ['Partial interval', ['Any occurrence in the interval is scored, even if brief', 'Systematically overestimates behavior']],
      ['Whole interval', ['Behavior must occur throughout the entire interval', 'Systematically underestimates behavior']],
      ['Momentary time sampling', ['The least biased discontinuous method']],
    ]),
    steps: [null, null, 1, 2, 3, null], finalStep: 3,
    caption: 'The three discontinuous methods sample behavior rather than capturing it completely.',
  },
  [`${MEAS}::Treatment Integrity and Social Validity: Why They Matter for Data Interpretation`]: {
    Diagram: cmp([
      ['High integrity, no behavior change', ['Indicates a genuinely ineffective procedure']],
      ['Low integrity, no behavior change', ['Uninterpretable', 'The procedure was not tested']],
    ]),
    steps: [null, null, null, 2, null], finalStep: 2,
  },
  [`${ETH}::Addressing Ethical Violations by Colleagues: Graduated Response`]: {
    Diagram: seq([
      ['Address informally', 'When appropriate and safe to do so'],
      ['Formal organizational channels', 'If informal resolution fails or is inappropriate'],
      ['Report to the BACB', 'Or the relevant regulatory body'],
    ]),
    steps: [3, 3, 3], focus: [null, [2], null], finalStep: 3,
  },
  [`${ASSESS}::The Assessment Hierarchy: Indirect, Descriptive, and Experimental`]: {
    Diagram: seq([
      ['Indirect', 'Interviews, rating scales'],
      ['Descriptive', 'Direct ABC observation, scatterplots'],
      ['Experimental functional analysis', 'Systematic manipulation of antecedents and consequences'],
    ], ['Low experimental rigor', 'Highest rigor']),
    steps: [3, 3, 3, 3], focus: [null, [2], [1], null], finalStep: 3,
  },
  [`${BCP}::Differential Reinforcement: DRO, DRI, DRA, and DRL — Selecting the Right Procedure`]: {
    Diagram: cmp([
      ['DRO', ['Reinforces the absence of the target behavior', 'Function-agnostic', 'Does not teach a replacement behavior']],
      ['DRI', ['Reinforces a behavior physically incompatible with the target']],
      ['DRA', ['Reinforces an alternative behavior', 'May serve the same function']],
    ], 'DRA and DRI address function and build skills.'),
    steps: [1, 2, 3, null, 4, 4], finalStep: 4,
  },
  [`${BCP}::Chaining: Forward, Backward, and Total Task — Selecting and Troubleshooting`]: {
    Diagram: cmp([
      ['Forward chaining', ['First step taught independently', 'All remaining steps prompted']],
      ['Backward chaining', ['Last step taught independently', 'All preceding steps prompted', 'Client always completes the chain and receives reinforcement']],
      ['Total task presentation', ['All steps attempted every session', 'Prompts as needed']],
    ]),
    steps: [2, 3, 3, null], finalStep: 3,
  },
  [`${SEL}::Function-Based Intervention Selection: Matching Procedure to Maintaining Variable`]: {
    Diagram: seq([
      ['Attention', 'Extinction (ignoring), FCT, DRA'],
      ['Escape', 'Escape extinction, FCT, antecedent modifications'],
      ['Tangible', 'Extinction, FCT, delay/denial tolerance training'],
      ['Automatic', 'Matched stimulation NCR, response blocking, environmental enrichment'],
    ], null, true),
    steps: [null, 1, 2, 3, 4, 4], finalStep: 4,
    caption: 'Treatment components matched to each maintaining reinforcer.',
  },
  [`${SUP}::Behavioral Skills Training (BST): The Evidence-Based Supervision Model`]: {
    Diagram: seq([
      ['Instruction', 'Describe the skill verbally or in writing'],
      ['Modeling', 'Demonstrate with a client or through role-play'],
      ['Rehearsal', 'The supervisee practices the skill'],
      ['Feedback', 'Specific and immediate'],
    ]),
    steps: [4, 4, null, 4], focus: [null, [2], null, null], finalStep: 4,
  },
  [`${SUP}::Functional Assessment of Supervisee Performance Problems`]: {
    Diagram: cmp([
      ['Skills deficit', ['Does not know how', 'Requires training (BST)']],
      ['Motivation deficit', ['Knows how but does not perform consistently', 'Requires altering the consequence conditions', 'Reinforcement, monitoring']],
    ]),
    steps: [null, 2, null, null], finalStep: 2,
  },
  [`${CP}::Behavior, Response, and Response Class: Instance vs. Group`]: {
    Diagram: seq([
      ['Response', 'One single instance of behavior'],
      ['Functional response class', 'Members produce the same effect on the environment'],
      ['Topographical response class', 'Members share the same form'],
    ], null, true),
    steps: [null, 3, 3, 3, 3], focus: [null, [0], [1, 2], [1], null], finalStep: 3,
  },
  [`${CP}::Unconditioned, Conditioned, and Generalized Reinforcers`]: {
    Diagram: seq([
      ['Unconditioned', 'Works without any learning history'],
      ['Conditioned', 'Gains its effect through pairing'],
      ['Generalized conditioned', 'Paired with many different reinforcers'],
    ], null, true),
    steps: [3, 3, 3, 3, 3, 3], focus: [[0], [1], [2], [1], [1, 2], null], finalStep: 3,
  },
  [`${CP}::Compound Schedules: Concurrent, Multiple, Mixed, and Chained`]: {
    Diagram: seq([
      ['Concurrent', 'Options available at the same time'],
      ['Multiple', 'Components alternate, each with its own signal'],
      ['Mixed', 'Components alternate, with no signal'],
      ['Chained', 'Fixed order, main reinforcer after the last one'],
    ], null, true),
    steps: [null, 4, 4, 4, 4, 4], focus: [null, [0], [1], [2], [3], null], finalStep: 4,
  },
  [`${CP}::Multiple Control in Verbal Behavior: Convergent and Divergent`]: {
    Diagram: cmp([
      ['Convergent', ['Several variables strengthen a single response', 'Hunger, the apple, and the question all evoke "apple"']],
      ['Divergent', ['One variable strengthens several responses', '"Winter" may strengthen "snow," "cold," and "boots"']],
    ]),
    steps: [null, 1, 2, 2, null], finalStep: 2,
  },
  [`${CP}::Behavioral Momentum: Why Some Behavior Persists`]: {
    Diagram: cmp([
      ['Response rate', ['Like velocity', 'Depends mainly on the contingency between response and reinforcer']],
      ['Resistance to change', ['Like mass', 'Depends mainly on how much reinforcement was delivered in that context']],
    ]),
    steps: [null, 2, 2, 2, null, null, null], finalStep: 2,
  },
  [`${CP}::The Matching Law: Behavior as Choice`]: {
    Diagram: bars([
      ['One response', '40 of every 50 reinforcers', 80, 'about 80% of responding'],
      ['All other responses', '10 of every 50 reinforcers', 20, 'about 20% of responding'],
    ]),
    steps: [null, 2, 2, null, null, null], finalStep: 2,
  },
  [`${CP}::Imitation vs. Observational Learning`]: {
    Diagram: cmp([
      ['Imitation', ['Same form as the model', 'Follows the model closely in time', 'The model is the controlling variable']],
      ['Observational learning', ['Depends on what someone did and what happened as a result', 'Does not require the same form', 'The change can appear much later']],
    ]),
    steps: [1, 1, 2, 2, null, null], finalStep: 2,
  },
  [`${BCP}::Trial-Based vs. Free-Operant Procedures`]: {
    Diagram: cmp([
      ['Trial-based', ['The instructor controls each opportunity', 'Suits new discriminations and rare skills', 'Measure: percentage correct']],
      ['Free operant', ['The learner can respond at any time and pace', 'Suits fluency, initiation, and everyday use', 'Measure: rate']],
    ]),
    steps: [1, 2, 2, 2, 2, null], finalStep: 2,
  },
  [`${BCP}::Teaching for Emergent Relations and Generative Performance`]: {
    Diagram: seq([
      ['Taught: A to B, A to C', 'Trained directly'],
      ['Symmetry: B to A, C to A', 'Reversed relations, not trained'],
      ['Equivalence: B to C, C to B', 'Never paired in training'],
    ], null, true),
    steps: [null, 1, 3, null, null, null, null], finalStep: 3,
  },
  [`${MEAS}::Continuous or Discontinuous? How to Classify Any Data Sheet`]: {
    Diagram: cmp([
      ['Continuous', ['Counting responses', 'Timing each episode', 'Timing latency']],
      ['Discontinuous', ['Interval recording', 'Time sampling']],
    ]),
    steps: [1, 2, 2, 2, null, null], finalStep: 2,
  },
  [`${MEAS}::Measuring Efficiency: What Did the Result Cost?`]: {
    Diagram: seq([
      ['Trials to criterion', 'Opportunities needed to reach the standard'],
      ['Training duration', 'Total time spent teaching'],
      ['Cost-benefit analysis', 'Gains weighed against resources'],
    ], null, true),
    steps: [null, 3, null, 3, null, 3, null], focus: [null, [0], null, [1], null, [2], null], finalStep: 3,
  },
  [`${EXP}::Independent and Dependent Variables: Changed vs. Measured`]: {
    Diagram: cmp([
      ['Independent variable', ['Changed on purpose', 'Usually the intervention', 'Shown in treatment integrity data']],
      ['Dependent variable', ['Measured to see whether it changed', 'Usually the target behavior', 'Shown in outcome data']],
    ]),
    steps: [2, 2, null, 2, null], finalStep: 2,
  },
  [`${EXP}::Single-Case and Group Designs: What Each One Answers Well`]: {
    Diagram: cmp([
      ['Single-case design', ['Repeated measures of each person', 'Shows when and how behavior changed']],
      ['Group design', ['Average scores of groups', 'Suits questions about a population']],
    ]),
    steps: [2, 1, 2, null, null, null], finalStep: 2,
  },
  [`${EXP}::Comparative, Component, and Parametric Analyses`]: {
    Diagram: seq([
      ['Comparative: which treatment?', 'Two or more different interventions'],
      ['Component: which parts?', 'Parts removed or added one at a time'],
      ['Parametric: how much?', 'Different values of one variable'],
    ], null, true),
    steps: [3, 3, 3, 3, 3, null], focus: [null, [0], [1], [2], null, null], finalStep: 3,
  },
  [`${ETH}::What Unethical Behavior Puts at Risk: Self, Others, and the Profession`]: {
    Diagram: seq([
      ['Self', 'Certification, liability, employment'],
      ['Others', 'Harm, lost treatment time, lost privacy'],
      ['Profession', 'Trust, funding, access to services'],
    ], null, true),
    steps: [3, 3, 3, 3, 3, null], focus: [null, [0], [1], [2], null, null], finalStep: 3,
  },
  [`${ETH}::Relationship Skills: Listening, Feedback, Input, and Collaboration`]: {
    Diagram: seq([
      ['Active listening', 'Restate it and check'],
      ['Accepting feedback', 'Ask for specifics, state the change'],
      ['Seeking input', 'Ask before the decision'],
      ['Collaborating', 'Shared goals and data'],
    ], null, true),
    steps: [null, 4, 4, 4, 4, null, null], focus: [null, [0], [1], [2], [3], null, null], finalStep: 4,
  },
  [`${ETH}::Personal Bias: Catch It Before It Shapes a Decision`]: {
    Diagram: seq([
      ['Look for a pattern', 'In your own decisions'],
      ['Check it', 'Similar cases, a second observer'],
      ['Correct it', 'Fix the decisions it affected'],
    ]),
    steps: [null, null, null, null, 1, 2, 3], finalStep: 3,
  },
  [`${ASSESS}::Cultural Variables in Assessment: Ask, Adjust, Interpret`]: {
    Diagram: seq([
      ['Ask', 'The client and the family, early'],
      ['Adjust', 'Tools, materials, people present'],
      ['Interpret', 'By standards that matter to the family'],
    ]),
    steps: [null, 1, null, null, 3, null], finalStep: 3,
  },
  [`${SEL}::Writing Goals You Can Observe and Measure`]: {
    Diagram: seq([
      ['Learner', 'Who'],
      ['Condition', 'When, where, and what help'],
      ['Behavior', 'What two people can see or hear'],
      ['Criterion', 'What counts as mastery'],
    ], null, true),
    steps: [4, 4, 4, 4, null, null, null], focus: [null, [1], [2], [3], null, null, null], finalStep: 4,
  },
}

export const mediaFor = (domain, title) => LESSON_MEDIA[`${domain}::${title}`] || null
