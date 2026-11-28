import { siGithub, siInstagram, siTelegram, siX } from 'simple-icons';
import { PixelIcon } from '../lib/pixelIcon';
import { EMAIL, LINKEDIN } from '../lib/pixelMasks';

export type SocialIconName = 'linkedin' | 'instagram' | 'telegram' | 'github' | 'x' | 'email';

// Official logos from simple-icons (pinned). The path and the brand colour are used as they are.
// LinkedIn is not in simple-icons 14 and later, so it keeps its pixel mark.
const BRANDS: Partial<Record<SocialIconName, { path: string; hex: string }>> = {
  instagram: siInstagram,
  telegram: siTelegram,
  github: siGithub,
  x: siX,
};

// GitHub and X are almost black. In the dark tile they are drawn in the ink colour instead.
// This only changes the colour, never the shape of the logo.
const INK_IN_DARK = new Set<SocialIconName>(['github', 'x']);

const PIXEL: Partial<Record<SocialIconName, string[]>> = {
  linkedin: LINKEDIN,
  email: EMAIL,
};

// A framed tile: the same 3px border and hard shadow as the cards and buttons.
// Decorative: the link next to it has the text label.
export function SocialIcon({ name, size = 24 }: { name: SocialIconName; size?: number }) {
  const brand = BRANDS[name];
  const pixel = PIXEL[name];
  const classes = ['social-tile', INK_IN_DARK.has(name) ? 'social-tile--ink' : ''].filter(Boolean).join(' ');

  return (
    <span className={classes} aria-hidden="true">
      {brand ? (
        <svg viewBox="0 0 24 24" width={size} height={size} fill={`#${brand.hex}`} focusable="false">
          <path d={brand.path} />
        </svg>
      ) : (
        <PixelIcon mask={pixel ?? EMAIL} size={size} />
      )}
    </span>
  );
}
