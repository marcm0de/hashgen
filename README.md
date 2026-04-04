# HashGen 🔐

A real-time hash generator powered by the Web Crypto API. Paste or type text and instantly see SHA-1, SHA-256, SHA-384, and SHA-512 hashes — all computed client-side in your browser.

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss)

## Features

- **Instant Hashing** — Hashes update in real time as you type
- **Multiple Algorithms** — SHA-1, SHA-256, SHA-384, SHA-512
- **One-Click Copy** — Copy any hash to clipboard instantly
- **Web Crypto API** — Uses the browser's native cryptography engine (no libraries)
- **100% Client-Side** — No data ever leaves your browser
- **Dark Mode** — Sleek dark interface by default

## Screenshot

<!-- Add a screenshot here -->
![HashGen Screenshot](screenshot.png)

## Getting Started

```bash
git clone https://github.com/marcm0de/hashgen.git
cd hashgen
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Tech Stack

- [Next.js 16](https://nextjs.org/) (App Router)
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS v4](https://tailwindcss.com/)
- Web Crypto API (browser-native)

## How It Works

The app uses the [SubtleCrypto.digest()](https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/digest) method from the Web Crypto API to compute hashes entirely in the browser. No server round-trips, no third-party libraries.

## License

[MIT](LICENSE)
