import { useId } from 'react';
import { blobShapes } from '../data/blobShapes';

/**
 * A soft shape that morphs when `shape` changes. With `image`, the picture is
 * shown inside the shape; without it, the shape is filled with the text color.
 * `blend` is for photos on a white background: the white takes on the shape's
 * tint, so the shape stays visible on the white page.
 */
function Blob({ shape = 0, image, alt = '', className = '', blend = false }) {
  const clipId = useId();
  const path = blobShapes[shape] ?? blobShapes[0];
  const pathProps = { d: blobShapes[0], style: { d: `path("${path}")` } };

  return (
    <svg
      className={`blob ${className}`.trim()}
      viewBox="0 0 200 200"
      role={image && alt ? 'img' : undefined}
      aria-label={image && alt ? alt : undefined}
      aria-hidden={image && alt ? undefined : true}
    >
      {image ? (
        <>
          <defs>
            <clipPath id={clipId}>
              <path {...pathProps} />
            </clipPath>
          </defs>
          <rect className={blend ? 'blob-backdrop blob-backdrop--photo' : 'blob-backdrop'} width="200" height="200" clipPath={`url(#${clipId})`} />
          <image className={blend ? 'blob-photo' : undefined} href={image} width="200" height="200" preserveAspectRatio="xMidYMid slice" clipPath={`url(#${clipId})`} />
        </>
      ) : (
        <path className="blob-fill" {...pathProps} />
      )}
    </svg>
  );
}

export default Blob;
