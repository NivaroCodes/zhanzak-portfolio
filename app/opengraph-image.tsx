import { ImageResponse } from 'next/og';
import { MASK, buildCells } from '../lib/avatarMask';
import { profile } from '../lib/content';

export const alt = `${profile.name}: ${profile.roles.join(', ')}`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const PIXEL = 25;

// The social preview. ImageResponse supports only flexbox and absolute positions,
// and it uses its default font.
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 80px',
          background: '#1d0f19',
          color: '#ffe4ef',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', width: 540 }}>
          <div style={{ display: 'flex', flexDirection: 'column', fontSize: 84, lineHeight: 1.15 }}>
            {profile.name.split(' ').map((word) => (
              <div key={word}>{word}</div>
            ))}
          </div>
          <div style={{ width: 120, height: 10, margin: '36px 0', background: '#ff4f86' }} />
          <div style={{ fontSize: 32, color: '#ffb3cf' }}>{profile.roles.join(' · ')}</div>
        </div>

        {/* A light frame: the outline of the avatar has the same colour as the background. */}
        <div style={{ display: 'flex', padding: 24, background: '#fff0f5', border: '8px solid #ff4f86' }}>
          <div
            style={{
              display: 'flex',
              position: 'relative',
              width: MASK[0].length * PIXEL,
              height: MASK.length * PIXEL,
            }}
          >
            {buildCells().map((cell) => (
              <div
                key={`${cell.x}-${cell.y}`}
                style={{
                  position: 'absolute',
                  left: cell.x * PIXEL,
                  top: cell.y * PIXEL,
                  width: PIXEL,
                  height: PIXEL,
                  background: cell.c,
                }}
              />
            ))}
          </div>
        </div>
      </div>
    ),
    size,
  );
}
