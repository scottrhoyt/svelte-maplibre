import { describe, it, expect } from 'vitest';
import { convertBoundsToUserFormat, isReportedBounds } from './types';
import { LngLat, LngLatBounds } from 'maplibre-gl';

describe('convertBoundsToUserFormat', () => {
  const sw = new LngLat(-10, -20);
  const ne = new LngLat(10, 20);
  const bounds = new LngLatBounds(sw, ne);

  it('returns flat array when input is flat array', () => {
    const result = convertBoundsToUserFormat(bounds, [-10, -20, 10, 20]);
    expect(result).toEqual([-10, -20, 10, 20]);
  });

  it('returns array of LngLat when input is array of LngLat', () => {
    const result = convertBoundsToUserFormat(bounds, [sw, ne]);
    expect(result).toEqual([sw, ne]);
  });

  it('returns nested array when input is nested array', () => {
    const result = convertBoundsToUserFormat(bounds, [
      [-10, -20],
      [10, 20],
    ]);
    expect(result).toEqual([
      [-10, -20],
      [10, 20],
    ]);
  });

  it('returns original bounds when input is undefined', () => {
    const result = convertBoundsToUserFormat(bounds, undefined);
    expect(result).toBe(bounds);
  });

  it('returns original bounds when input is LngLatBounds', () => {
    const result = convertBoundsToUserFormat(bounds, bounds);
    expect(result).toBe(bounds);
  });
});

describe('isReportedBounds', () => {
  // A moveend report, as `convertBoundsToUserFormat` writes it for a nested-array host.
  const reported: [[number, number], [number, number]] = [
    [-116.66724223133929, 33.3392555466735],
    [-116.65073847764154, 33.358907623511655],
  ];

  it('is false before the map has reported a viewport', () => {
    expect(isReportedBounds(reported, undefined)).toBe(false);
  });

  it('is true for the reported viewport, in any bounds spelling', () => {
    expect(isReportedBounds(reported, reported)).toBe(true);
    expect(isReportedBounds([...reported[0], ...reported[1]], reported)).toBe(true);
    expect(isReportedBounds(LngLatBounds.convert(reported), reported)).toBe(true);
  });

  it('is true for a copy, not only the same object (Svelte may proxy the assigned array)', () => {
    expect(isReportedBounds(structuredClone(reported), reported)).toBe(true);
  });

  it('is false for bounds the host asked for', () => {
    expect(
      isReportedBounds(
        [
          [-116.66, 33.34],
          [-116.65, 33.35],
        ],
        reported
      )
    ).toBe(false);
  });

  it('compares exactly: a value a hair off the report is not the report', () => {
    // The drift observed between moveend and the effect's flush (1.3e-6 on a corner).
    const drifted: [[number, number], [number, number]] = [
      [-116.66724094802417, 33.33925568412903],
      [-116.65073976095056, 33.35890678815146],
    ];
    expect(isReportedBounds(drifted, reported)).toBe(false);
  });
});
