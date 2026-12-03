# FireBlog

A lightweight blog built with **Angular 22**, **Firebase SDK 12** (Realtime Database + Authentication), **Bootstrap 5**, and **Marked** for Markdown rendering.

## Development

```bash
npm install
npm start
```

Open `http://localhost:4200/` in your browser.

## Testing

```bash
npm test
```

## Production Build & Deploy

```bash
npm run build
firebase deploy
```

Build output is emitted to `dist/fireblog/browser` (configured in `firebase.json`).
