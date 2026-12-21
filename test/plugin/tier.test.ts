import { describe, expect, it } from 'vitest';
import { resolveModelTier, TIER_MAPPING } from '../../src/plugin/tier';

describe('plugin/tier', () => {
  it('exports TIER_MAPPING with known flash models', () => {
    expect(TIER_MAPPING['gemini-3.8-flash']).toBeDefined();
    expect(TIER_MAPPING['gemini-3.8-flash'].low).toBe('gemini-3.8-flash-low');
    expect(TIER_MAPPING['gemini-3.8-flash'].medium).toBe('gemini-3.8-flash-medium');
    expect(TIER_MAPPING['gemini-3.8-flash'].high).toBe('gemini-3.8-flash-high');
    expect(TIER_MAPPING['gemini-4-argon']).toBeDefined();
    expect(TIER_MAPPING['gemini-4-argon'].low).toBe('gemini-4-argon-low');
    expect(TIER_MAPPING['gemini-4-argon'].medium).toBe('gemini-4-argon-medium');
    expect(TIER_MAPPING['gemini-4-argon'].high).toBe('gemini-4-argon-high');
    expect(TIER_MAPPING['gemini-4-carbon']).toBeDefined();
    expect(TIER_MAPPING['gemini-4-carbon'].low).toBe('gemini-4-carbon-low');
    expect(TIER_MAPPING['gemini-4-carbon'].medium).toBe('gemini-4-carbon-medium');
    expect(TIER_MAPPING['gemini-4-carbon'].high).toBe('gemini-4-carbon-high');
    expect(TIER_MAPPING['gemini-4-hydrogen']).toBeDefined();
    expect(TIER_MAPPING['gemini-4-hydrogen'].low).toBe('gemini-4-hydrogen-low');
    expect(TIER_MAPPING['gemini-4-hydrogen'].medium).toBe('gemini-4-hydrogen-medium');
    expect(TIER_MAPPING['gemini-4-hydrogen'].high).toBe('gemini-4-hydrogen-high');
    expect(TIER_MAPPING['gemini-4-hydrogen'].xhigh).toBe('gemini-4-hydrogen-xhigh');
    expect(TIER_MAPPING['gemini-4-neon']).toBeDefined();
    expect(TIER_MAPPING['gemini-4-neon'].low).toBe('gemini-4-neon-low');
    expect(TIER_MAPPING['gemini-4-neon'].medium).toBe('gemini-4-neon-medium');
    expect(TIER_MAPPING['gemini-4-neon'].high).toBe('gemini-4-neon-high');
    expect(TIER_MAPPING['gemini-4-neon'].xhigh).toBe('gemini-4-neon-xhigh');
    expect(TIER_MAPPING['gemini-helium']).toBeDefined();
    expect(TIER_MAPPING['gemini-helium'].low).toBe('gemini-helium-low');
    expect(TIER_MAPPING['gemini-helium'].medium).toBe('gemini-helium-medium');
    expect(TIER_MAPPING['gemini-helium'].high).toBe('gemini-helium-high');
    expect(TIER_MAPPING['gemini-helium'].xhigh).toBe('gemini-helium-xhigh');
  });

  it('returns unmapped model unchanged', () => {
    expect(resolveModelTier('claude-3-5-sonnet')).toBe('claude-3-5-sonnet');
  });

  it('defaults to medium when no tier requested', () => {
    expect(resolveModelTier('gemini-3.8-flash')).toBe('gemini-3.8-flash-medium');
    expect(resolveModelTier('gemini-4-argon')).toBe('gemini-4-argon-medium');
    expect(resolveModelTier('gemini-4-carbon')).toBe('gemini-4-carbon-medium');
    expect(resolveModelTier('gemini-4-hydrogen')).toBe('gemini-4-hydrogen-medium');
    expect(resolveModelTier('gemini-4-neon')).toBe('gemini-4-neon-medium');
    expect(resolveModelTier('gemini-helium')).toBe('gemini-helium-medium');
  });

  it('resolves tier from model suffix (@low, @high)', () => {
    expect(resolveModelTier('gemini-3.8-flash@low')).toBe('gemini-3.8-flash-low');
    expect(resolveModelTier('gemini-3.8-flash@high')).toBe('gemini-3.8-flash-high');
    expect(resolveModelTier('gemini-3.8-flash@medium')).toBe('gemini-3.8-flash-medium');
    expect(resolveModelTier('gemini-4-hydrogen@xhigh')).toBe('gemini-4-hydrogen-xhigh');
    expect(resolveModelTier('gemini-4-neon@xhigh')).toBe('gemini-4-neon-xhigh');
    expect(resolveModelTier('gemini-helium@xhigh')).toBe('gemini-helium-xhigh');
  });

  it('resolves tier from RequestInit headers', () => {
    const init: RequestInit = {
      headers: { 'x-agy-tier': 'low' },
    };
    expect(resolveModelTier('gemini-3.8-flash', init)).toBe('gemini-3.8-flash-low');
  });

  it('resolves tier from direct Headers object', () => {
    const headers = new Headers({ 'x-agy-tier': 'high' });
    expect(resolveModelTier('gemini-3.8-flash', headers)).toBe('gemini-3.8-flash-high');
  });

  it('prefers header tier over suffix tier', () => {
    const init: RequestInit = {
      headers: { 'x-agy-tier': 'high' },
    };
    expect(resolveModelTier('gemini-3.8-flash@low', init)).toBe('gemini-3.8-flash-high');
  });

  it('defaults to medium if unknown tier requested', () => {
    expect(resolveModelTier('gemini-3.8-flash@ultra')).toBe('gemini-3.8-flash-medium');
  });
});
