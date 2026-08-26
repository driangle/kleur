import { describe, it, expect } from "vitest";
import { random } from "../src/random.js";

const ITERATIONS = 50;

describe("random()", () => {
  it("returns a valid color with no options", () => {
    for (let i = 0; i < ITERATIONS; i++) {
      const c = random();
      expect(c.red).toBeGreaterThanOrEqual(0);
      expect(c.red).toBeLessThanOrEqual(255);
      expect(c.green).toBeGreaterThanOrEqual(0);
      expect(c.green).toBeLessThanOrEqual(255);
      expect(c.blue).toBeGreaterThanOrEqual(0);
      expect(c.blue).toBeLessThanOrEqual(255);
      expect(c.alpha).toBe(1);
    }
  });

  it("respects hue: 'warm' constraint", () => {
    for (let i = 0; i < ITERATIONS; i++) {
      // Use high saturation so hue is meaningful after round-trip
      const c = random({
        hue: "warm",
        saturation: [50, 100],
        lightness: [30, 70],
      });
      const h = c.hue;
      // Warm: 0-90 or 330-360 (with tolerance for HSL round-trip)
      const isWarm = h <= 91 || h >= 329;
      expect(isWarm).toBe(true);
    }
  });

  it("respects hue: 'cool' constraint", () => {
    for (let i = 0; i < ITERATIONS; i++) {
      // Use high saturation so hue is meaningful after round-trip
      const c = random({
        hue: "cool",
        saturation: [50, 100],
        lightness: [30, 70],
      });
      const h = c.hue;
      // Cool: 90-330 (HSL round-trip can shift hue by a few degrees)
      expect(h).toBeGreaterThanOrEqual(85);
      expect(h).toBeLessThanOrEqual(335);
    }
  });

  it("respects hue: [min, max] constraint", () => {
    for (let i = 0; i < ITERATIONS; i++) {
      // Use high saturation so hue is meaningful after round-trip
      const c = random({
        hue: [200, 250],
        saturation: [50, 100],
        lightness: [30, 70],
      });
      const h = c.hue;
      // HSL round-trip rounding can shift hue by a few degrees
      expect(h).toBeGreaterThanOrEqual(195);
      expect(h).toBeLessThanOrEqual(255);
    }
  });

  it("respects saturation constraint", () => {
    for (let i = 0; i < ITERATIONS; i++) {
      // Constrain lightness to mid-range so saturation is meaningful after round-trip
      const c = random({ saturation: [80, 100], lightness: [30, 70] });
      const s = c.hsl.s;
      expect(s).toBeGreaterThanOrEqual(75);
      expect(s).toBeLessThanOrEqual(100);
    }
  });

  it("respects lightness constraint", () => {
    for (let i = 0; i < ITERATIONS; i++) {
      // HSL round-trip rounding can shift lightness by a few points
      const c = random({ lightness: [40, 60] });
      const l = c.lightness;
      expect(l).toBeGreaterThanOrEqual(35);
      expect(l).toBeLessThanOrEqual(65);
    }
  });

  it("respects alpha option", () => {
    for (let i = 0; i < ITERATIONS; i++) {
      const c = random({ alpha: 0.5 });
      expect(c.alpha).toBe(0.5);
    }
  });

  it("auto-corrects inverted saturation range", () => {
    for (let i = 0; i < ITERATIONS; i++) {
      const c = random({ saturation: [100, 0], lightness: [30, 70] });
      const s = c.hsl.s;
      expect(s).toBeGreaterThanOrEqual(0);
      expect(s).toBeLessThanOrEqual(100);
    }
  });

  it("auto-corrects inverted lightness range", () => {
    for (let i = 0; i < ITERATIONS; i++) {
      const c = random({ lightness: [60, 40] });
      const l = c.lightness;
      expect(l).toBeGreaterThanOrEqual(35);
      expect(l).toBeLessThanOrEqual(65);
    }
  });

  it("auto-corrects inverted hue range", () => {
    for (let i = 0; i < ITERATIONS; i++) {
      const c = random({
        hue: [250, 200],
        saturation: [50, 100],
        lightness: [30, 70],
      });
      const h = c.hue;
      expect(h).toBeGreaterThanOrEqual(195);
      expect(h).toBeLessThanOrEqual(255);
    }
  });

  it("composes multiple constraints", () => {
    for (let i = 0; i < ITERATIONS; i++) {
      const c = random({
        hue: "warm",
        saturation: [80, 100],
        lightness: [40, 60],
        alpha: 0.8,
      });
      const h = c.hue;
      expect(h <= 90 || h >= 330).toBe(true);
      expect(c.hsl.s).toBeGreaterThanOrEqual(79);
      expect(c.lightness).toBeGreaterThanOrEqual(39);
      expect(c.lightness).toBeLessThanOrEqual(61);
      expect(c.alpha).toBe(0.8);
    }
  });

  it("produces deterministic output with custom rng", () => {
    let i = 0;
    const rng = () => [0.1, 0.5, 0.9][i++ % 3];
    const c1 = random({ rng });
    i = 0;
    const c2 = random({ rng });
    expect(c1.red).toBe(c2.red);
    expect(c1.green).toBe(c2.green);
    expect(c1.blue).toBe(c2.blue);
  });

  it("uses custom rng for constrained options", () => {
    const rng = () => 0.5;
    const c = random({
      hue: [100, 200],
      saturation: [20, 80],
      lightness: [30, 70],
      rng,
    });
    // rng() = 0.5 → midpoint of each range
    expect(c.hue).toBeCloseTo(150, 0);
    expect(c.hsl.s).toBeCloseTo(50, 0);
    expect(c.lightness).toBeCloseTo(50, 0);
  });

  it("falls back to Math.random when rng is not provided", () => {
    // Just verify it doesn't crash — non-deterministic
    const c = random();
    expect(c.red).toBeGreaterThanOrEqual(0);
    expect(c.red).toBeLessThanOrEqual(255);
  });
});
