import { marqueeRows } from '../lib/content';
import { SetIcon } from '../lib/pixelIcon';

// How many times a row repeats its items in each half of the track.
const COPIES = 3;

// The pink band. Each track has two equal halves and moves by one of them, so the loop has no seam.
export function Marquee() {
  return (
    <div className="marquee" aria-hidden="true">
      {marqueeRows.map((items, row) => (
        <div className="marquee-row" key={row}>
          <div className={row % 2 ? 'marquee-track marquee-track--right' : 'marquee-track'}>
            {[0, 1].map((half) => (
              <div className="marquee-half" key={half}>
                {Array.from({ length: COPIES }, (_, copy) =>
                  items.map((item) => (
                    // Phones show the first copy only (see the CSS).
                    <span className="marquee-item" data-extra={copy ? '' : undefined} key={`${copy}-${item.text}`}>
                      <SetIcon name={item.icon} size={20} />
                      <span>{item.text}</span>
                      <SetIcon name="star" size={12} className="marquee-separator" />
                    </span>
                  )),
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
