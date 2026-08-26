import { describe, it, expect } from "vitest";
import { hsl, hsb } from "../src/parse.js";

/**
 * Out-of-range HSL/HSB inputs are clamped to their domains *before* conversion.
 * Clamping the resulting RGB instead is not equivalent — degenerate
 * combinations (s > 100 with l < 0) used to leave a channel slightly positive.
 */

const rgbOf = (c: { red: number; green: number; blue: number }) => ({
  r: c.red,
  g: c.green,
  b: c.blue,
});

const BLACK = { r: 0, g: 0, b: 0 };
const WHITE = { r: 255, g: 255, b: 255 };

describe("hsl() input clamping", () => {
  it("treats saturation > 100 as 100", () => {
    expect(rgbOf(hsl(40, 150, 50))).toEqual(rgbOf(hsl(40, 100, 50)));
  });

  it("treats saturation < 0 as 0", () => {
    expect(rgbOf(hsl(40, -50, 50))).toEqual(rgbOf(hsl(40, 0, 50)));
  });

  it("yields black for negative lightness even with saturation > 100", () => {
    expect(rgbOf(hsl(40, 150, -10))).toEqual(BLACK);
  });

  it("yields white for lightness > 100 even with saturation > 100", () => {
    expect(rgbOf(hsl(40, 150, 110))).toEqual(WHITE);
  });

  it("wraps negative hue", () => {
    expect(rgbOf(hsl(-10, 100, 50))).toEqual(rgbOf(hsl(350, 100, 50)));
  });

  it("wraps hue past 360", () => {
    expect(rgbOf(hsl(400, 100, 50))).toEqual(rgbOf(hsl(40, 100, 50)));
  });

  it("clamps alpha to 0-1", () => {
    expect(hsl(40, 100, 50, 5).alpha).toBe(1);
    expect(hsl(40, 100, 50, -5).alpha).toBe(0);
  });

  it("leaves in-range inputs untouched", () => {
    expect(rgbOf(hsl(0, 100, 50))).toEqual({ r: 255, g: 0, b: 0 });
    expect(rgbOf(hsl(120, 100, 50))).toEqual({ r: 0, g: 255, b: 0 });
    expect(rgbOf(hsl(240, 100, 50))).toEqual({ r: 0, g: 0, b: 255 });
  });
});

describe("hsb() input clamping", () => {
  it("treats saturation > 100 as 100", () => {
    expect(rgbOf(hsb(40, 150, 50))).toEqual(rgbOf(hsb(40, 100, 50)));
  });

  it("yields black for negative brightness even with saturation > 100", () => {
    expect(rgbOf(hsb(40, 150, -10))).toEqual(BLACK);
  });

  it("treats brightness > 100 as 100", () => {
    expect(rgbOf(hsb(40, 150, 110))).toEqual(rgbOf(hsb(40, 100, 100)));
  });

  it("wraps negative hue", () => {
    expect(rgbOf(hsb(-10, 100, 100))).toEqual(rgbOf(hsb(350, 100, 100)));
  });

  it("wraps hue past 360", () => {
    expect(rgbOf(hsb(400, 100, 100))).toEqual(rgbOf(hsb(40, 100, 100)));
  });

  it("leaves in-range inputs untouched", () => {
    expect(rgbOf(hsb(0, 100, 100))).toEqual({ r: 255, g: 0, b: 0 });
    expect(rgbOf(hsb(120, 100, 100))).toEqual({ r: 0, g: 255, b: 0 });
    expect(rgbOf(hsb(240, 100, 100))).toEqual({ r: 0, g: 0, b: 255 });
  });
});
