import Image from 'next/image';
import { PixelIcon } from '../lib/pixelIcon';
import { CERTIFICATE, MEDAL } from '../lib/pixelMasks';

type Props = {
  kind: 'certificate' | 'medal';
  image?: string; // a path in public/certificates/ or public/achievements/
};

// 56x56 in both cases, so the layout does not move when an image is added.
// The text beside it names the item, so the badge is decorative.
export function Badge({ kind, image }: Props) {
  return (
    <span className={`badge badge-${kind}`} aria-hidden="true">
      {image ? (
        <Image src={image} alt="" width={56} height={56} />
      ) : (
        <PixelIcon mask={kind === 'medal' ? MEDAL : CERTIFICATE} size={56} />
      )}
    </span>
  );
}
