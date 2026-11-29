// The pixel glasses on the avatar. CSS shows them while <html> has the "has-glasses" class.
const CLASS = 'has-glasses';

// components/Konami.tsx listens for this event and flashes its overlay.
export const GLASSES_FLASH_EVENT = 'glasses:flash';

// The overlay flashes each time the glasses are put on.
export function setGlasses(on: boolean) {
  document.documentElement.classList.toggle(CLASS, on);
  if (on) window.dispatchEvent(new Event(GLASSES_FLASH_EVENT));
}

// Returns true if the glasses are now on.
export function toggleGlasses() {
  const on = !document.documentElement.classList.contains(CLASS);
  setGlasses(on);
  return on;
}
