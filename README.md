# OpenCode Antigravity CLI Auth Plugin (with Gemini Enterprise Support)

[![License](https://img.shields.io/github/license/ariffrahimin/opencode-agy-auth)](https://github.com/ariffrahimin/opencode-agy-auth/blob/main/LICENSE)
[![GitHub stars](https://img.shields.io/github/stars/ariffrahimin/opencode-agy-auth?style=social)](https://github.com/ariffrahimin/opencode-agy-auth)

An [OpenCode](https://opencode.ai/) authentication plugin that integrates the Antigravity CLI (`agy`) OAuth provider (`google-agy`) into OpenCode, with **support for both Google Cloud Gemini Enterprise (`businessaicode.googleapis.com`) and consumer accounts (`daily-cloudcode-pa.googleapis.com`)** — including automatic enterprise license discovery to resolve `"You do not have a valid license of this product (#3501)"` errors.

> **Important Notice**
> - This is an **unofficial community plugin** and is not affiliated with or endorsed by Google.
> - OAuth credentials are stored locally in `~/.local/share/opencode/auth.json` under the `google-agy` key. Treat this file as sensitive and **never commit or share it**.
> - If you need officially supported third-party API access, use OpenCode's built-in Google AI Studio API key or Vertex AI provider instead.

## Features

- **Gemini Enterprise Support (`businessaicode.googleapis.com`)**: Automatically discovers your Gemini Enterprise license via `:selfAssignLicense`, attaches your enterprise `entitlement` (`userTier`, `licenseLocation`), and routes requests to `businessaicode.googleapis.com/v1beta`.
- **Consumer Code Assist Support (`daily-cloudcode-pa.googleapis.com`)**: Seamlessly handles consumer accounts, project onboarding, SSE streaming, and retry backoff.
- **Automatic Project ID Resolution**: Reads your project ID from `OPENCODE_AGY_PROJECT_ID`, OpenCode's `opencode.json` (`providers.google-agy.settings.projectId` / `provider.google-agy.options.projectId`), `~/.gemini/antigravity-cli/settings.json` (`gcp.project`), or `GOOGLE_CLOUD_PROJECT` — in clear precedence order.
- **PKCE OAuth 2.0 Flow**: Supports browser login as well as copy-paste callback login over SSH or headless environments.
- **Built-in Quota Tools & Commands**: Inspect per-model quota buckets and weekly/5-hour summaries directly from OpenCode.
- **Dual OpenCode Compatibility**: Natively supports both **OpenCode v2** and **OpenCode v1 (>= 1.18.29)** out of the box.

## Supported Models

All models are registered under the **`google-agy`** provider (`Antigravity CLI`):

| Model ID | Reasoning Tiers | Context Window | Max Output |
| :--- | :--- | ---: | ---: |
| `gemini-4-neon` | `low`, `medium`, `high`, `xhigh` | 1,048,576 | 65,536 |
| `gemini-4-hydrogen` | `low`, `medium`, `high`, `xhigh` | 1,048,576 | 65,536 |
| `gemini-4-carbon` | `low`, `medium`, `high` | 1,048,576 | 65,536 |
| `gemini-4-argon` | `low`, `medium`, `high` | 1,048,576 | 65,536 |
| `gemini-helium` | `low`, `medium`, `high`, `xhigh` | 1,048,576 | 65,536 |
| `gemini-3.8-flash` | `low`, `medium`, `high` | 1,048,576 | 65,536 |
| `gemini-3.7-flash` | `low`, `medium`, `high` | 1,048,576 | 65,536 |
| `gemini-3.6-flash` | `low`, `medium`, `high` | 1,048,576 | 65,536 |
| `gemini-3.1-pro` | `low`, `high` | 1,048,576 | 65,536 |
| `claude-opus-5-5` | `low`, `medium`, `high` | 1,000,000 | 128,000 |
| `claude-sonnet-5-5` | `low`, `medium`, `high` | 1,000,000 | 128,000 |
| `gpt-oss-120b-medium` | `medium` (fixed) | 131,072 | 32,768 |

*Availability of specific models depends on your account tier and entitlement.*

## Installation

Install directly from GitHub using the OpenCode CLI:

```bash
opencode plugin add github:ariffrahimin/opencode-agy-auth
```

### Updating to the Latest Version

Because OpenCode caches `github:` plugins locally, clear the cached package and restart OpenCode whenever you want to pull the latest commit from `main`:

```bash
rm -rf ~/.cache/opencode/npm/git-opencode-agy-auth-*
opencode
```

## Configuration

### OpenCode v2 (Recommended)

Edit `~/.config/opencode/opencode.json`:

```json
{
  "$schema": "https://opencode.ai/config.json",
  "plugins": ["github:ariffrahimin/opencode-agy-auth"],
  "providers": {
    "google-agy": {
      "settings": {
        "projectId": "your-google-cloud-project-id"
      }
    }
  }
}
```

### OpenCode v1 (>= 1.18.29)

Edit `~/.config/opencode/opencode.json`:

```json
{
  "$schema": "https://opencode.ai/config.json",
  "plugin": ["github:ariffrahimin/opencode-agy-auth"],
  "provider": {
    "google-agy": {
      "options": {
        "projectId": "your-google-cloud-project-id"
      }
    }
  }
}
```

> **Personal Gmail / Consumer Accounts:** Omit `projectId` unless you specifically intend to bind requests to a Google Cloud project. Setting an unlicensed GCP project ID on a personal account can cause Google to return `#3501`.

### Project ID Resolution Order

When multiple sources are present, the plugin resolves your Google Cloud Project ID in the following order (highest precedence first):

1. `OPENCODE_AGY_PROJECT_ID` environment variable
2. OpenCode provider config (`providers["google-agy"].settings.projectId` in v2, or `provider["google-agy"].options.projectId` in v1)
3. Config file fallback: `${XDG_CONFIG_HOME:-~/.config}/opencode/opencode.json` (then `config.json`)
4. Antigravity CLI settings file: `~/.gemini/antigravity-cli/settings.json` (`gcp.project`)
5. `GOOGLE_CLOUD_PROJECT` / `GOOGLE_CLOUD_PROJECT_ID` environment variables

This ensures that an explicit `projectId` in `opencode.json` always overrides an unrelated `GOOGLE_CLOUD_PROJECT` variable in your shell environment.

### First-Time Authentication

1. Launch `opencode` and connect/authenticate the **Antigravity CLI (`google-agy`)** integration when prompted (or via OpenCode's auth/provider menu).
2. Complete the Google OAuth flow in your browser.
3. Copy the full redirect URL (or authorization code) and paste it back into OpenCode if prompted.
4. Credentials are saved locally to `~/.local/share/opencode/auth.json` under `google-agy`.

## Usage

Select the **`google-agy`** (**Antigravity CLI**) provider and pick any supported model and reasoning tier variant in OpenCode.

### Quota Commands & Tools

Check your remaining quota directly in OpenCode using slash commands:

- **OpenCode v2:**
  - `/agy-quota` — Per-model detail view with remaining tokens, progress bars, and reset timers.
  - `/agy-quota-summary` — Grouped summary showing weekly and 5-hour limits by model family.
- **OpenCode v1:**
  - `/agyquota` — Per-model detail view.
  - `/agyquotasummary` — Grouped weekly and 5-hour summary.

You can also ask naturally (which invokes the `agy_quota` or `agy_quota_summary` tool):
> "What is my current agy quota?"
> "Show me my quota summary"

## Environment Variables

| Variable | Description |
| :--- | :--- |
| `OPENCODE_AGY_PROJECT_ID` | Highest-precedence Google Cloud Project ID override. |
| `GOOGLE_CLOUD_PROJECT` / `GOOGLE_CLOUD_PROJECT_ID` | Lowest-precedence fallback project ID (overridden by `opencode.json` and `OPENCODE_AGY_PROJECT_ID`). |
| `OPENCODE_AGY_AUTH_PROXY` | HTTP/HTTPS proxy URL for authentication and API requests behind a corporate firewall. |
| `OPENCODE_AGY_ENDPOINT` | Override the default `https://daily-cloudcode-pa.googleapis.com` Code Assist endpoint. |
| `OPENCODE_AGY_CLI_VERSION` | Override the Antigravity CLI version sent in the `User-Agent` header. |
| `OPENCODE_AGY_VERBOSE_LOGS` | Set to `"1"` to enable verbose diagnostic logging for project and model requests. |
| `AGY_LOG` | Set to `"1"` to log full transformed requests and responses via the chat logger. |
| `OPENCODE_HEADLESS` | Set to `"1"` to disable automatic browser launch and hyperlinks in headless/SSH environments. |

## Troubleshooting

### Error `#3501`: `"You do not have a valid license of this product"`

This HTTP `403` error means Google rejected the account/project combination for the targeted endpoint. Check the following:

1. **Refresh the plugin cache first** to make sure you are running the latest commit:
   ```bash
   rm -rf ~/.cache/opencode/npm/git-opencode-agy-auth-*
   ```
2. **Gemini Enterprise / Workspace users:**
   - Verify `providers["google-agy"].settings.projectId` in `~/.config/opencode/opencode.json` matches the exact GCP project where your Gemini Enterprise license is assigned.
   - Check if your shell has a conflicting `GOOGLE_CLOUD_PROJECT` environment variable (`env | grep GOOGLE_CLOUD_PROJECT`). You can test with an explicit override:
     ```bash
     OPENCODE_AGY_PROJECT_ID=your-enterprise-project-id opencode
     ```
3. **Personal Gmail users:**
   - Make sure no Enterprise `projectId` is configured in `opencode.json`, and unset `GOOGLE_CLOUD_PROJECT` / `GOOGLE_CLOUD_PROJECT_ID` if they point to an unlicensed GCP project.
4. **Reset stale cached credentials:**
   - Remove the `"google-agy"` entry from `~/.local/share/opencode/auth.json`, restart OpenCode, and complete the OAuth login again.
5. **Account or regional eligibility:**
   - Confirm that the official Antigravity app or CLI works on the same network and account. If official clients also return `#3501`, the restriction is on the Google account, license assignment, or VPN/region rather than the plugin.

### Collecting Debug Logs

Run OpenCode with verbose logging enabled to inspect project resolution and outbound requests:

```bash
OPENCODE_AGY_VERBOSE_LOGS=1 opencode
```

## Disk Persistence

The plugin lazily persists turn-state, thought-signature cache, and retry-cooldown data under `${XDG_CONFIG_HOME:-~/.config}/opencode/` (or `%APPDATA%\opencode\` on Windows) using atomic writes so state survives OpenCode restarts:

- `antigravity-turn-states.json` — tracks thinking/reasoning state across request turns (24-hour TTL, throttled writes).
- Signature cache & `CooldownStore` — preserves thought signatures and rate-limit cooldowns across restarts.

If disk initialization fails (e.g., read-only filesystem or container permission errors), the plugin automatically falls back to memory-only mode and logs a warning.

## Local Development & Testing

1. **Clone, install, and build:**
   ```bash
   npm install
   npm run ci:build
   ```

2. **Run tests and verification gates:**
   ```bash
   npm test
   npm run test:coverage
   npm run typecheck
   npm run smoke:node-import
   ```

3. **Load your local build in OpenCode:**
   Point `opencode.json` to the absolute path of your local checkout:
   - **OpenCode v2:**
     ```json
     {
       "$schema": "https://opencode.ai/config.json",
       "plugins": ["/absolute/path/to/opencode-agy-auth"]
     }
     ```
   - **OpenCode v1:**
     ```json
     {
       "$schema": "https://opencode.ai/config.json",
       "plugin": ["/absolute/path/to/opencode-agy-auth"]
     }
     ```
   After making edits, rebuild with `npm run ci:build` and restart OpenCode.

## OpenCode Runtime Compatibility

The plugin exports a dual-compatible entrypoint that works automatically in both runtimes with no special flags:

- **OpenCode v2**: Loaded via `Plugin.define` / `setup(ctx)` using provider/model transforms, AI SDK hooks, session hooks (`http.request`, `http.response`, `retry`), and PKCE OAuth integration.
- **OpenCode v1 (>= 1.18.29)**: Loaded via the `server(options)` hook with custom OAuth loader, fetch interceptor, tools, and slash commands.

## Star History & Support

If this plugin saved you time or made using Antigravity models in OpenCode smoother, consider giving the repository a star on [GitHub](https://github.com/ariffrahimin/opencode-agy-auth) — it helps others discover the project.
