# Cipher

[![Vue.js](https://img.shields.io/badge/vue.js-3.x-brightgreen.svg)](https://vuejs.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
![GitHub repo size](https://img.shields.io/github/repo-size/patriarxis/cipher)

A secure, client-side password generator. Generate strong passwords instantly — everything stays in your browser.

## Features

- Cryptographically secure generation (`crypto.getRandomValues`)
- Length, character sets, and ambiguous-character exclusion
- Strength meter and one-click copy
- Light / dark theme
- Preferences saved to `localStorage`

## Develop

```bash
npm install
npm run dev
```

## Test

```bash
npm test
```

## Build

```bash
npm run build
npm run preview
```

Built assets use base path `/` (Vercel / custom domain root).
