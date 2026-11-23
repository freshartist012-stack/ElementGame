# Kinesis Arena — Android Project (`com.rio.elementgame`)

Offline 3D elemental combat game running inside an Android `WebView` using unminified ES modules, CSS, and procedural Three.js visuals.

## Build & Signing

- **SDK Config**: `minSdk 26`, `targetSdk 36`, `compileSdk 34`
- **Release Bundle Command**:
  ```bash
  ./gradlew bundleRelease \
    -Pandroid.injected.signing.store.file=/path/to/keystore.jks \
    -Pandroid.injected.signing.store.password="$STORE_PASSWORD" \
    -Pandroid.injected.signing.key.alias="$KEY_ALIAS" \
    -Pandroid.injected.signing.key.password="$KEY_PASSWORD"
  ```

## What Each File Does

- `settings.gradle` / `build.gradle` / `gradle.properties` / `gradle/wrapper/gradle-wrapper.properties`: Gradle workspace repositories, AGP 8.5.2 + Kotlin 1.9.24 setup, and AndroidX/JVM settings.
- `app/build.gradle` & `app/proguard-rules.pro`: Configures `com.rio.elementgame`, SDK levels, GitHub Actions `-Pandroid.injected.signing.*` release signing, and keeps `@JavascriptInterface` methods.
- `app/src/main/AndroidManifest.xml`: Hardware-accelerated landscape `MainActivity`, WebGL ES 2.0+ feature declaration, and adaptive launcher icon links.
- `app/src/main/java/com/rio/elementgame/MainActivity.kt`: Fullscreen immersive `WebView` host, back-button pause forwarding, lifecycle pause/resume, and `AndroidBridge` binding.
- `app/src/main/java/com/rio/elementgame/webview/LocalWebAssetHandler.kt`: Intercepts requests on `https://appassets.androidplatform.net/assets/` with explicit MIME types (`text/javascript`, `text/css`, `image/svg+xml`) and blocks external traffic.
- `app/src/main/java/com/rio/elementgame/storage/GameStateStore.kt`: `SharedPreferences` wrapper for native settings persistence.
- `app/src/main/java/com/rio/elementgame/network/NetworkTransport.kt`: Decoupled Host/Joiner network interface currently backed by `OfflineLoopbackTransport`.
- `app/src/main/java/com/rio/elementgame/bridge/GameBridge.kt`: `@JavascriptInterface` bridge connecting JS storage/network calls to Kotlin.
- `app/src/main/res/...`: Adaptive launcher icon vector XMLs (`ic_launcher_background.xml`, `ic_launcher_foreground.xml`) and dark fullscreen theme.
- `app/src/main/assets/`:
  - `index.html`, `css/styles.css`, `assets/*.svg`: Shell page, readable Tailwind styles, and SVG emblems.
  - `js/main.js`, `js/App.js`, `js/types/character.js`: React entry, game modes, pause/graphics menu (with download/export buttons removed).
  - `js/components/*.js`: `Viewport3D.js` (3D simulation loop & AI), `GamingHud.js`, and `AnalogStick.js`.
  - `js/three/*.js`: Element combat systems (`earthbending`, `firebending`, `airbending`, `waterbending`, `trapSystem`), character rig/poses, physics, and procedural canvas textures.
  - `js/storage/GameStateStorage.js` & `js/network/NetworkSession.js`: Storage wrapper and network session hooks.
  - `vendor/*.js`: Local unminified ESM copies of React 19, Three.js, and used Lucide icons.

## How Game State Is Stored

1. **In-Match Runtime State**: Lives in React state (`App.js`) for active mode, selected elements, pause/camera mode, and HUD snapshots, while 60 FPS positions, HP, energy, cooldowns, active earth mountains, and combat hitboxes run in mutable refs inside `Viewport3D.js`.
2. **Persistent Settings**: Graphics quality (`kinesis_gfx`) and user preferences are saved via `GameStateStorage.js` into WebView `localStorage` and mirrored to Android `SharedPreferences` (`kinesis_arena_state`) through `GameBridge.kt` / `GameStateStore.kt`.

## How Host and Joiner Will Talk to Each Other (Future Multiplayer)

- **Host (Authoritative Simulation)**: Runs `Viewport3D.js` combat/physics, applies local player inputs plus incoming Joiner `input_frame` packets, and broadcasts compact `state_snapshot` envelopes (`seq`, `ts`, fighter positions, headings, HP, energy, active attacks, mountains/walls) via `NetworkSession.broadcastHostSnapshot()` -> `GameBridge.sendNetworkPacket()` -> `NetworkTransport`.
- **Joiner (Input Sender + Snapshot Renderer)**: Sends analog movement, jump, dodge, ride, melee, and elemental charge/release commands via `NetworkSession.sendInputFrame()` and interpolates its fighters from the Host's `state_snapshot` packets in `NetworkSession.onNativePacket()`.
