// Reading-ruler geometry. Same rules as RulerGeometry.kt in the Android skeleton.

/** A clear band centred on `centre`, kept wholly inside a pane of `height`, with dim areas around it. */
export function rulerLayout(height, centre, bandHeight) {
  if (!(height > 0)) throw new RangeError('height must be positive');
  const band = clamp(bandHeight, 1, height);
  const top = clamp(centre - band / 2, 0, height - band);
  return { top, bottom: top + band, above: top, below: height - top - band };
}

/** Where to scroll so a line sits at `at` (0 to 1) of the pane, without going past either end. */
export function scrollTarget(lineCentre, paneHeight, contentHeight, at = 0.4) {
  return clamp(lineCentre - paneHeight * at, 0, Math.max(0, contentHeight - paneHeight));
}

export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
