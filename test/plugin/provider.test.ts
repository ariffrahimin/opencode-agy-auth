import { describe, it, expect, vi } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  resolveConfiguredProjectId,
  resolveConfiguredProjectIdFromConfig,
  resolveConfiguredProjectIdFromClient,
} from '../../src/plugin/provider.js';

describe('provider helpers', () => {
  it('resolves configured project ID from provider options, config, or provider', () => {
    expect(
      resolveConfiguredProjectId({
        provider: { id: 'google-agy', options: { projectId: 'p-prov' } } as any,
      })
    ).toBe('p-prov');

    expect(
      resolveConfiguredProjectId({
        configProjectId: 'p-cfg-id',
      })
    ).toBe('p-cfg-id');

    expect(
      resolveConfiguredProjectId({
        config: {
          provider: {
            'google-agy': {
              options: { projectId: 'p-conf' },
            },
          },
        } as any,
      })
    ).toBe('p-conf');

    expect(
      resolveConfiguredProjectId({
        env: { OPENCODE_AGY_PROJECT_ID: 'p-env' } as any,
      })
    ).toBe('p-env');

    expect(resolveConfiguredProjectId({ env: {} })).toBeUndefined();
  });

  it('resolves configured project ID from client', async () => {
    const clientMock = {
      config: {
        get: vi.fn().mockResolvedValue({
          data: {
            provider: {
              'google-agy': {
                options: { projectId: 'p-client' },
              },
            },
          },
        }),
      },
    };

    const id = await resolveConfiguredProjectIdFromClient(clientMock as any);
    expect(id).toBe('p-client');
  });

  it('prefers opencode.json providers.google-agy.settings.projectId over GOOGLE_CLOUD_PROJECT env', () => {
    const tempDir = mkdtempSync(join(tmpdir(), 'opencode-agy-provider-'));
    try {
      const opencodeDir = join(tempDir, 'opencode');
      mkdirSync(opencodeDir, { recursive: true });
      writeFileSync(
        join(opencodeDir, 'opencode.json'),
        JSON.stringify({
          providers: {
            'google-agy': {
              settings: {
                projectId: 'next-gemini-ent-prd',
              },
            },
          },
        }),
        'utf8'
      );

      expect(
        resolveConfiguredProjectId({
          env: {
            XDG_CONFIG_HOME: tempDir,
            GOOGLE_CLOUD_PROJECT: 'code-assist-std',
            GOOGLE_CLOUD_PROJECT_ID: 'code-assist-std',
          } as any,
        })
      ).toBe('next-gemini-ent-prd');

      // OPENCODE_AGY_PROJECT_ID still takes highest precedence
      expect(
        resolveConfiguredProjectId({
          env: {
            OPENCODE_AGY_PROJECT_ID: 'explicit-env-proj',
            XDG_CONFIG_HOME: tempDir,
            GOOGLE_CLOUD_PROJECT: 'code-assist-std',
          } as any,
        })
      ).toBe('explicit-env-proj');
    } finally {
      rmSync(tempDir, { recursive: true, force: true });
    }
  });
});
