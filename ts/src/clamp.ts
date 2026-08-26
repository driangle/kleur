/**
 * Channel domain clamping.
 *
 * Every color channel has a documented domain. Inputs are clamped (never
 * rejected) so that signal-driven callers can push values past the edges and
 * get a sensible saturated result instead of an error or degenerate math.
 */

import { InvalidChannelError } from "./errors.js";

/** RGB channel: rounded into 0-255. Throws on non-finite input. */
export const clampByte = (v: number): number => {
  if (!Number.isFinite(v)) throw new InvalidChannelError("byte", v);
  return Math.round(Math.min(255, Math.max(0, v)));
};

/** Alpha channel: clamped to 0-1. Throws on non-finite input. */
export const clampAlpha = (v: number): number => {
  if (!Number.isFinite(v)) throw new InvalidChannelError("alpha", v);
  return Math.min(1, Math.max(0, v));
};

/** Hue: wrapped into 0-360, so -10 and 350 are the same angle. */
export const clampHue = (v: number): number => ((v % 360) + 360) % 360;

/** Percentage channel (saturation, lightness, brightness): clamped to 0-100. */
export const clampPercent = (v: number): number =>
  Math.min(100, Math.max(0, v));
