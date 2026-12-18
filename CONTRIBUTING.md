# Contributing to CustomAI

Thank you for contributing to **CustomAI**! Whether you are adding a new AI provider, improving UI accessibility, or fixing a protocol edge case, we appreciate your help.

---

## Development Setup

```bash
git clone https://github.com/raigenlabs/CustomAI.git
cd CustomAI
npm install
cp .env.example .env
npm run dev
```

Before opening a pull request, verify that all checks pass:

```bash
npm test
npm run lint
npm run build
```

---

## Adding a New AI Provider

All provider definitions live in a single declarative registry: `src/shared/providers.ts`.

1. Open `src/shared/providers.ts` and add a new `ProviderConfig` entry to `PROVIDERS`:
   - `id`: Unique lowercase slug (e.g. `"myprovider"`).
   - `name`: Display name shown in the Workbench and Providers Directory.
   - `category`: `'Frontier Labs' | 'Inference Clouds' | 'Local & Self-Hosted' | 'Custom'`.
   - `protocol`: `'openai' | 'anthropic' | 'gemini' | 'cohere'`. Most modern providers implement `'openai'`.
   - `baseUrl`: Base endpoint URL without trailing slash (e.g. `https://api.example.com/v1`).
   - `defaultTextModel` and `models`: Up-to-date default and preset model IDs.
2. Add a unit test case in `src/shared/providers.test.ts` if introducing a new protocol adapter or URL behavior.
3. Run `npm test && npm run lint && npm run build`.

---

## Code & Pull Request Guidelines

- Keep UI components modular under `src/components/` and pure logic under `src/shared/` so it remains unit-testable with `node:test`.
- Never persist user-entered API keys to server disk, logs, or external analytics.
- Ensure all interactive controls have accessible labels, keyboard support, and responsive behavior across desktop and mobile viewports.
- Reference any related issue number in your PR description.

## Community Standards

Please read and follow our [Code of Conduct](./CODE_OF_CONDUCT.md).
