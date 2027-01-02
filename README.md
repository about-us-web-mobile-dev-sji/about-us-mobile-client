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
There is no space to configure: the backend lists the documents of every space
the signed-in user may read.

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

## Architecture

Ports and adapters (clean architecture), one folder per feature, same layers
as the NestJS backend. The rules below are checked by `npm run lint`
(`eslint.config.js`).

```
app/                     Expo Router routes only: each file re-exports a screen
src/app.module.ts        composition root: HTTP clients + one module per feature
src/core/                shared technical code, no feature knowledge
  http/                  axios client, token interceptor (one refresh on 401),
                         typed errors (NetworkError, HttpError), AccessTokenSource port
  config/env.ts          EXPO_PUBLIC_* variables
  theme/ i18n/ device/   palette + light/dark mode, FR/EN, share/network…
src/shared/ui/           app components built on gluestack (BottomSheet,
                         ContextMenu, RenameDialog, EmptyState, IconButton…)
src/shared/ui/gluestack/ gluestack-ui v5 components (copied, editable)
src/features/<feature>/
  domain/models/         types + pure business rules (e.g. turn.ts)
  domain/ports/          interfaces the application needs (e.g. ChatAssistant)
  domain/errors/         business errors
  application/use-cases/ one class per file, one execute() method
  infrastructure/        adapters implementing the ports: http/ (axios adapter,
                         dto/, mappers/), storage/, google/, sqlite/
  presentation/          screens/ (JSX only), components/ (gluestack),
                         view-models/ (screen state + use case calls),
                         hooks/ (UI behaviour), formatters/ (display text)
  <feature>.module.ts    wires adapters into use cases
  index.ts               what other features may import
```

| Layer | May import | Never imports |
| --- | --- | --- |
| `domain` | itself | React, Expo, axios, other layers |
| `application` | `domain` | React, Expo, axios, `infrastructure`, `presentation` |
| `infrastructure` | `domain`, `src/core` | `application`, `presentation`, `src/app.module.ts` |
| `presentation` | `domain`, `src/shared`, `src/core` (not `http`) | `infrastructure`, axios |
| `presentation/view-models` | also `src/app.module.ts` (to reach use cases) | `infrastructure`, axios |

Other rules:

- A screen declares no function: it reads its view models and passes callbacks
  to components. No `Alert`, network call or computation in a screen.
- Messages and confirmations use `useDialog()` (`src/shared/ui/dialog`, gluestack
  AlertDialog), never React Native's `Alert`.
- The domain does not speak the API's language: `nom`, `typeFichier`,
  `pinnedAt`, `model` stay in DTOs; mappers translate them.
- A feature imports another feature only through its `index.ts`;
  `src/core` and `src/shared` never import a feature.
- New screen: `presentation/screens/XScreen.tsx` + its view model, then a
  one-line route in `app/` (`export { default } from '@/src/features/...';`).
- New API call: a port method in `domain/ports`, its axios implementation (DTO +
  mapper) in `infrastructure/http`, a use case, then register it in
  `<feature>.module.ts`.

## UI kit: gluestack-ui

Every component is built with gluestack-ui v5 (NativeWind 4, Tailwind CSS 3).
Colours come from theme classes (`bg-background`, `bg-card`, `text-foreground`,
`text-muted-foreground`, `text-primary`, `border-border`, `text-destructive`),
whose values are computed from the app palette in `src/core/theme/theme-colors.ts`
(`gluestack-ui-provider/config.ts`): change a colour there and both light and dark
modes follow. Icons stay on `@expo/vector-icons` and take `useTheme().colors`.

Add a gluestack component with:

```bash
npx gluestack-ui@latest add <component>
```

The CLI copies it into `src/shared/ui/gluestack/` (`gluestack-ui.config.json`)
and adds a `.npmrc` with `legacy-peer-deps`: delete it, and install any missing
dependency with `npx expo install`. Delete any `index.web.tsx` it creates for a
layout or text component: those render DOM tags and break on the web.
Restart Metro with `npx expo start -c` after changing the Tailwind config.

## Interface-to-API connections

| Mobile interface | API connection |
| --- | --- |
| Google sign-in | `POST /auth/mobile/login/google`; the returned access/refresh tokens are stored securely on iOS/Android. |
| Chat and regenerate | `POST /chat` sends a question and optional resource UUID; answers and retrieved references are scoped to the signed-in student's spaces. The backend persists successful turns and returns the conversation ID and title. |
| Chat history | `GET /chat/conversations` lists the signed-in user's conversations; `GET /chat/conversations/:id` restores one; `PATCH /chat/conversations/:id` saves its edited title. |
| Documents, search results and attach-document sheet | `GET /mediatheque` (optional `search`; the backend picks the user's readable spaces); tapping a resource opens its URL. |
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
