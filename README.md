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
