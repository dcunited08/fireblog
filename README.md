# FireBlog

A lightweight blog built with **Angular 22**, **Firebase SDK 12** (Realtime Database + Authentication), **Bootstrap 5**, and **Marked** for Markdown rendering.

## Development

```bash
npm install
npm start
```

Open `http://localhost:4200/` in your browser.

## Testing & Typechecking

```bash
npm run typecheck
npm run test:ci
```

## Production Build & Deployment

Build output is emitted to `dist/fireblog/browser` (configured in `firebase.json` for Firebase project `jdanielcook` in `.firebaserc`).

### Automatic Deployment (GitHub Actions)

- **Pull requests to `master`**: `.github/workflows/firebase-hosting-pull-request.yml` builds and deploys a temporary Firebase Hosting preview channel URL and posts it to the PR.
- **Merges/pushes to `master`** (or manual `workflow_dispatch`): `.github/workflows/firebase-hosting-merge.yml` runs typecheck, unit tests + coverage, builds, and deploys live to `https://jdanielcook.web.app`.

#### One-time secret setup
Add a GitHub Actions repository secret named `FIREBASE_SERVICE_ACCOUNT_JDANIELCOOK` containing a Firebase service account JSON key with the **Firebase Hosting Admin** role:

1. In Firebase Console (`jdanielcook`) → **Project Settings** → **Service accounts** (or Google Cloud IAM), create/download a JSON key for a service account with **Firebase Hosting Admin** permissions.
2. Save it as a repository secret:
   ```bash
   gh secret set FIREBASE_SERVICE_ACCOUNT_JDANIELCOOK --repo dcunited08/fireblog < service-account.json
   ```

### Manual Deployment

```bash
npm run build
npx -y firebase-tools@latest deploy --only hosting
```
