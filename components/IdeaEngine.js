'use client';
import { useState } from 'react';
import { industries, industryData, goals } from '@/lib/content';

function Chips({ label, options, value, onChange }) {
  return (
    <fieldset>
      <legend>{label}</legend>
      {options.map((o) => (
        <button type="button" key={o} className="chip" aria-pressed={value === o} onClick={() => onChange(o)}>{o}</button>
      ))}
    </fieldset>
  );
}

export default function IdeaEngine() {
  const [industry, setIndustry] = useState(industries[0]);
  const [goal, setGoal] = useState(Object.keys(goals)[0]);
  const [plan, setPlan] = useState(null);

  function generate() {
    setPlan({
      id: Date.now(), // restarts the animation on every run
      title: `${industry}: ${goal.toLowerCase()}`,
      steps: [
        ['Sense', `Connect your ${industryData[industry]}`],
        ['Think', goals[goal].build],
        ['Act', goals[goal].act],
        ['First step', 'A two-part pilot: one real workflow, then measure the result'],
      ],
    });
    window.dispatchEvent(new Event('think'));
  }

  return (
    <div className="panel engine reveal">
      <Chips label="1. Your industry" options={industries} value={industry} onChange={setIndustry} />
      <Chips label="2. Your goal" options={Object.keys(goals)} value={goal} onChange={setGoal} />
      <button type="button" className="btn primary" onClick={generate}>Spark an idea ⚡</button>
      <div aria-live="polite">
        {plan && (
          <div key={plan.id} className="plan">
            <h3>{plan.title}</h3>
            <ol>
              {plan.steps.map(([k, v], i) => (
                <li key={k} style={{ animationDelay: `${0.3 + i * 0.45}s` }}><b>{k}</b><span>{v}</span></li>
              ))}
            </ol>
          </div>
        )}
      </div>
      <p className="small-print">An illustrative example built from templates, not a live AI model.</p>
    </div>
  );
}
