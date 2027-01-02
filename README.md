# About-us mobile

Client Expo/React Native for the About-us API.

## Run locally

1. Copy `.env.example` to `.env` and set the values below.
2. Start the API from `about-us-app` (`npm run start:dev`).
3. Run `npm install`, then `npx expo start`.

`EAS_PROJECT_ID` is only for linking this local checkout to an EAS project.
Set it in your ignored `.env` or `.env.local`; do not commit the value.

`EXPO_PUBLIC_API_URL` is the API origin (the API currently has no global URL
prefix). Use `http://10.0.2.2:3000` from the Android emulator, `http://localhost:3000`
from the iOS simulator, or the reachable LAN/HTTPS address on a physical device.
Set `EXPO_PUBLIC_ESPACE_ID` to a UUID the signed-in user is authorized to access;
the media-list endpoint requires it.

The app uses Google's native sign-in flow. Set `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`
to a **Web application** OAuth client ID; the backend's `GOOGLE_ALLOWED_AUDIENCES`
(or `GOOGLE_CLIENT_ID`) must accept this ID as the ID token audience. On iOS, also
set `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID`. These are public client identifiers, not
client secrets.

For Android, create an Android OAuth client in the same Google Cloud project using
the app package and the SHA-1 fingerprint of the build's signing certificate.
The Android client ID itself is registered in Google Cloud; the app uses the Web
client ID to request an ID token. For EAS cloud builds, configure the required
`EXPO_PUBLIC_GOOGLE_*_CLIENT_ID` values in that EAS project's environment as well
as in local `.env`. Rebuild the development client after changing native auth
configuration.

## Project structure

The app is organized by feature, with the same layers as the web client
(`features/<feature>/{domain,application,infrastructure,presentation}`).
A layer folder only exists when it has content.

```
app/                  Expo Router routes only: each file re-exports a screen
src/core/             technical code loaded once: api (HTTP client, tokens,
                      authenticated requests), theme, i18n (+ locales),
                      storage (SecureStore), device (network, share…)
src/shared/ui/        generic components with no API calls (BottomSheet,
                      IconButton, ScreenHeader…)
src/shared/ui/gluestack/  gluestack-ui v5 components (copied, editable)
src/features/
  auth/               Google sign-in, sign-out, current user
  onboarding/         splash and walkthrough screens
  chat/               conversations, answers, sources, drawer menu
  documents/          media library, document, search, downloads
  settings/           settings, appearance, local preferences
  offline/            local SQLite base, queue, documents and search (not wired yet)
```

Inside a feature, dependencies point toward `domain/`:

| Layer | Holds | Example (chat) |
| --- | --- | --- |
| `domain/` | models and ports (TypeScript types), no React or `fetch` | `ChatConversation`, `ChatRepository` |
| `application/` | hooks and use cases, plus `*-repository.ts`, the one place that picks the port's implementation | `useConversation`, `chat-repository.ts` |
| `infrastructure/` | port implementations: HTTP, SecureStore, SQLite | `httpChatRepository` |
| `presentation/` | screens and components | `ChatScreen`, `AnswerMessage` |

Rules (checked by `npm run lint`, see `eslint.config.js`):

- A new screen goes in `src/features/<feature>/presentation/screens/`, then a
  one-line route in `app/` (`export { default } from '@/src/features/...';`).
- `presentation/` never imports `infrastructure/` or `src/core/api`; it uses the
  hooks and repositories of `application/`.
- A feature imports another feature only through its `index.ts`
  (for example `@/src/features/documents`).
- `src/core` and `src/shared` never import a feature; `src/shared/ui` never
  calls the API.
- `EXPO_PUBLIC_*` variables are read only in `src/core/config/env.ts`.

## UI kit: gluestack-ui

gluestack-ui v5 is styled with NativeWind 4 (Tailwind CSS 3): `className`
works on React Native components. Its components are copied into
`src/shared/ui/gluestack/` (path set in `gluestack-ui.config.json`) and can be
edited there. Add one with:

```bash
npx gluestack-ui@latest add <component>
```

`GluestackUIProvider` wraps the app in `app/_layout.tsx` and follows the app's
light/dark mode. Configuration: `tailwind.config.js`, `global.css`,
`babel.config.js`, `metro.config.js` (`withNativeWind`). Restart Metro with
`npx expo start -c` after changing the Tailwind config, and rebuild the dev
client once (`react-native-svg` is a new native module).

## Interface-to-API connections

| Mobile interface | API connection |
| --- | --- |
| Google sign-in | `POST /auth/mobile/login/google`; the returned access/refresh tokens are stored securely on iOS/Android. |
| Chat and regenerate | `POST /chat` sends a question and optional resource UUID; answers and retrieved references are scoped to the signed-in student's spaces. The backend persists successful turns and returns the conversation ID and title. |
| Chat history | `GET /chat/conversations` lists the signed-in user's conversations; `GET /chat/conversations/:id` restores one; `PATCH /chat/conversations/:id` saves its edited title. |
| Documents, search results and attach-document sheet | `GET /mediatheque?espaceId=…` (and optional `search`); tapping a resource opens its URL. |
| Sign out | `POST /auth/mobile/logout`; local tokens are removed even if the API call fails. Authenticated requests renew an expired access token through `POST /auth/mobile/refresh`. |
| Settings profile | `GET /auth/me`; account email and role are loaded from the active session. |

Authenticated API calls use `Authorization: Bearer <accessToken>`. The API's
login response includes `user`, `sessionId`, `accessToken`, `refreshToken`,
`tokenType` and `expiresIn`; chat responds with `message`, optional
`references`, `conversationId` and `title`.

Conversation history is private to the authenticated user. Saved answers do not
yet have a backend endpoint, so that screen still shows an honest empty state
instead of sample content.
Offline downloads and push-notification controls are not implemented. Settings
choices are stored locally on the device; they are not synchronized to the
backend, and appearance/language/answer-style choices are not yet applied across
the app.
