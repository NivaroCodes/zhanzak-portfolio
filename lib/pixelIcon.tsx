// Draws a 16x16 mask as crisp pixel rectangles. "#" cells are filled with currentColor,
// so the icon follows the text colour and the theme. The outline logic of the avatar
// (lib/avatarMask.ts) does not fit here: icons have no outline.
// A multi-colour mask passes "colors": each letter in it is filled with its own colour.
// SetIcon draws an icon of the content set by its name.

import { ICON_MASKS, type IconName } from './pixelMasks';

type Props = {
  mask: string[];
  size?: number;
  className?: string;
  colors?: Record<string, string>;
};

export function PixelIcon({ mask, size = 24, className, colors }: Props) {
  return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      width={size}
      height={size}
      shapeRendering="crispEdges"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      {mask.flatMap((row, y) =>
        Array.from(row).flatMap((cell, x) => {
          const fill = colors?.[cell];
          return cell === '#' || fill ? [<rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={fill} />] : [];
        }),
      )}
    </svg>
  );
}

// The CSS variables are set in app/globals.css. A dark or pink surface overrides some of them there.
const ICON_COLORS = {
  o: 'var(--px-line)',
  p: 'var(--px-pink)',
  r: 'var(--px-red)',
  w: 'var(--px-white)',
};

// Decorative: the text beside the icon names the item.
export function SetIcon({ name, size, className }: { name: IconName; size?: number; className?: string }) {
  return <PixelIcon mask={ICON_MASKS[name]} colors={ICON_COLORS} size={size} className={className} />;
}
