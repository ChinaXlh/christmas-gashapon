# 2027 Christmas Gashapon · 圣诞盲盒扭蛋机

[简体中文](README.md) · **English** · [繁體中文](README.zh-TW.md)

Write three keywords that sum up your 2026, turn the golden knob, and draw a 3D Christmas ornament along with a New Year fortune slip you can save. The full experience works without any API key.

[One-minute intro video & downloads](https://github.com/ChinaXlh/christmas-gashapon/releases) · [Optional AI setup](#optional-ai-fortunes) · [MIT License](LICENSE)

![A red-and-gold gashapon machine with a keyword input panel against a snowy village backdrop](docs/preview.jpg)

> [!NOTE]
> The in-app interface is currently in Simplified Chinese. Button names in this guide are shown in Chinese with an English translation.

## Quick Start

Requires Node.js 22.13+ or 24+, and a browser with WebGL 2 support.

```bash
git clone https://github.com/ChinaXlh/christmas-gashapon.git
cd christmas-gashapon
npm ci
npm run dev
```

Open the local URL printed in the terminal. Rapier WASM is initialized on first load. Without AI configured, your keywords are processed locally in the browser only.

Built with React, TypeScript, Vite, and Tailwind CSS. Three.js and React Three Fiber handle real-time rendering, Rapier simulates capsule collisions, and Framer Motion plus the Web Audio API drive UI animations and sound effects.

## Project Structure

```text
public/                  Snowy village backdrop, holly decorations
src/
  main.tsx               React entry and local Chinese font
  App.tsx                Interaction flow and scene loading
  styles.css             Tailwind and responsive styles
  components/Panels.tsx  Keyword form, quick tags, fortune slip
  scene/
    Stage.tsx            Lighting, camera, snowfall, capsule-opening particles
    Machine.tsx          Glass dome, body, knob, capsule outlet
    Parts.tsx            Shared geometries, materials, and contact shadows
    Physics.tsx          Rapier container, collisions, and capsule dispensing
    Ornaments.tsx        Four Christmas ornaments
  lib/
    audio.ts             Web Audio sound effects
    fortune.ts           Fortune requests, content validation, and local fallback
    save.ts              Exports the fortune slip and live ornament as PNG
api/fortune.ts           Vercel function and local proxy for OpenAI-compatible services
tests/fortune.test.mjs   Tests for local fortunes, API format, and error handling
vite.config.ts           React, Tailwind, server routes
.env.example             Sample optional AI configuration
```

## How to Play

1. Enter three keywords, up to 12 characters each. Click a tag to fill it in; click again to remove it. Drag the machine to change the viewing angle.
2. Click **扭一下** (Spin) or the golden knob. The 19 capsules tumble under random impulses. After 1.5 seconds, a capsule of the matching color is removed from the dome and a same-colored rigid body spawns at the outlet, with Rapier simulating its drop and roll.
3. Click the capsule or **打开胶囊** (Open Capsule). You'll receive one of four ornaments at random: a sparkling Christmas tree, a snowman in a scarf, a red-and-gold gift box, or a golden Christmas star. Choose **保存签文卡片** (Save Fortune Card) to download a 1080 × 1500 PNG, or **再扭一次** (Spin Again) to reset.
4. Use the top-right corner to toggle sound and view instructions. When the system's reduced-motion setting is enabled, snowfall, opening particles, and ornament rotation are reduced or stopped.

## Optional AI Fortunes

Copy `.env.example` to `.env.local`, fill in `VITE_API_KEY`, `VITE_API_BASE_URL`, and optionally `VITE_API_MODEL`, then restart the dev server. The base URL should include the version path; the service appends `/chat/completions`. The project isolates client-side environment variables via Vite's `envPrefix` setting, so the key is only read on the server. Never commit your key.

```dotenv
VITE_API_KEY=
VITE_API_BASE_URL=https://api.openai.com/v1
VITE_API_MODEL=gpt-4o-mini
```

Once enabled, the three keywords are sent via a same-origin `POST /api/fortune`, and the server forwards them in Chat Completions format. If the request fails, times out, returns an unparsable response, or contains invalid fields, a local fortune is generated automatically. Model output is displayed as plain text only.

The dev server and local preview include a built-in proxy. Rebuild the preview after changing the configuration. Purely static hosting of `dist` works with local fortunes.

## Deploy to Vercel

Import the repository into Vercel, choose the root directory and the Vite framework preset, set the build command to `npm run build` and the output directory to `dist`. For the first deployment you can leave the environment variables empty; fortunes will be generated locally in the browser.

To enable online fortunes, first set up rate limiting for the public endpoint and a spending cap with your provider, then add the three environment variables above in your Vercel project settings and redeploy. Vercel deploys `api/fortune.ts` as a same-origin function. Visitors' keywords will be sent to the configured model service. Do not upload your local `.env` to the repository or publish it as a static file.

## Check & Preview

```bash
npm run check
npm test
npm run build
npm run preview
```

Tests use Node's built-in test runner with mocked responses, so no network access or real key is needed. The scene is loaded as a separate chunk at build time; Three.js and Rapier WASM make the 3D bundle fairly large. All models are built in code, the backdrop and holly are local images, and sound effects are synthesized in real time by the browser.

## License & Assets

This project is open source under the [MIT License](LICENSE). The backdrop and holly decorations were generated with ImageGen. Noto Serif SC is loaded via Fontsource under the SIL Open Font License 1.1. Third-party dependencies are subject to their respective licenses.

The intro video uses the site's actual 3D scene and sample local fortunes, with an original synthesized soundtrack and Mandarin narration synthesized by MeloTTS.
