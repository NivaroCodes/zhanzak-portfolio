import { profile } from '../lib/content';

export function StatusBadge() {
  const { state, label } = profile.status;

  return (
    <p className="status-badge" data-state={state}>
      <span className="status-dot" aria-hidden="true" />
      {label}
    </p>
  );
}
