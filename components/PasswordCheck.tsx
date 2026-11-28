'use client';

import { useState } from 'react';
import { passwordStrength, type Strength } from '../lib/passwordStrength';

const LABELS = { weak: 'Weak', fair: 'Fair', strong: 'Strong' };
const SEGMENTS = [1, 2, 3, 4];

export function PasswordCheck() {
  const [visible, setVisible] = useState(false);
  // Only the result is kept in state. The password itself stays in the input.
  const [result, setResult] = useState<Strength>(() => passwordStrength(''));
  const { level, score, tips } = result;

  return (
    <div className="panel pw-panel">
      <label className="pw-label" htmlFor="pw-input">
        Password
      </label>
      <div className="pw-row">
        {/* Uncontrolled on purpose: React would copy a controlled value into the HTML attribute.
            There is no form and no name, so Enter cannot put the password into the URL. */}
        <input
          id="pw-input"
          className="pw-input"
          type={visible ? 'text' : 'password'}
          onChange={(e) => setResult(passwordStrength(e.target.value))}
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          aria-describedby="pw-privacy"
        />
        <button
          type="button"
          className="pw-toggle"
          aria-pressed={visible}
          aria-controls="pw-input"
          aria-label="Show password"
          onClick={() => setVisible((v) => !v)}
        >
          Show
        </button>
      </div>
      <p id="pw-privacy" className="pw-privacy">
        Checked in your browser. Your password is never sent, stored or logged.
      </p>

      <div className="pw-bar" data-level={level ?? undefined} aria-hidden="true">
        {SEGMENTS.map((segment) => (
          <span className="pw-segment" key={segment}>
            <span className={segment <= score ? 'pw-fill is-on' : 'pw-fill'} />
          </span>
        ))}
      </div>
      <p className="pw-strength" aria-live="polite" aria-atomic="true">
        Strength: <strong>{level ? LABELS[level] : 'not checked yet'}</strong>
      </p>

      {tips.length ? (
        <>
          <h2 className="sub-title pw-tips-title">Tips</h2>
          <ul className="pw-tips">
            {tips.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
        </>
      ) : null}
    </div>
  );
}
