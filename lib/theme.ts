export type Theme = 'light' | 'dark';

// Sent after every theme change, so each control that shows the theme can update itself.
export const THEME_EVENT = 'theme:change';

export function readTheme(): Theme {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
}

// The one place that changes the theme: the toggle and the command palette both use it.
export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem('theme', theme);
  } catch {
    // storage can be blocked; the theme still switches for this page view
  }
  window.dispatchEvent(new Event(THEME_EVENT));
}
