# Browser smoke test

`browser-smoke-test.js` is a zero-dependency Chromium smoke test for the static GitHub Pages site. It uses Node.js 22's built-in WebSocket implementation to communicate with Chromium DevTools Protocol, so no Playwright, Puppeteer, Firebase emulator or AI service is required.

## Run locally

From the repository root:

```bash
python3 -m http.server 4173
```

In a second terminal:

```bash
node browser-smoke-test.js
```

The test assumes Chromium is at `/usr/bin/chromium`. Override it when needed:

```bash
CHROMIUM=/path/to/chromium node browser-smoke-test.js
```

For a deployed or alternate static host:

```bash
SMOKE_BASE_URL=https://leung-tech.github.io/English-web/ node browser-smoke-test.js
```

## Coverage

The test verifies the public login gate and account-page entry without submitting credentials or creating an account. It then uses the visible `Continue as guest` practice flow to verify:

- P1, P2, P3, P4, P5 and P6: choose a grade and language module, answer every objective item, receive feedback, and reach the score result.
- S1, S2 and S3: choose a reading module with a complete progress result, answer every objective item, and verify the bilingual score summary.
- S4, S5 and S6: choose the advanced grammar module, start the ten-minute original-practice timer, answer an objective item, and verify the timed score changes from `0 / 10` to `1 / 10`.

The test uses a fresh temporary Chromium profile. It does not send credentials, create or delete Firebase users, write student drafts, upload writing or speaking content, or call an AI service. The page's browser-local progress flow is used only to exercise the public UI; no learner account data is created by the test.

## Optional diagnostics

```bash
SMOKE_DEBUG=1 node browser-smoke-test.js
```

This prints the primary-question transition after each `Next` action. The test exits with code `0` only when all login, answer, feedback and scoring assertions pass.
