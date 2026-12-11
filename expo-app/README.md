# Selah Bible — React Native Expo (JavaScript)

Built exclusively with **JavaScript (`.js`)**, **functional components**, and **React Hooks** (`useState`, `useEffect`, `useRef`, `useMemo`, `useCallback`, `useContext`).

## Features
- **Video per Story**: `StoryVideoPlayer.js` uses `expo-video` (`useVideoPlayer` + `VideoView`) with fullscreen, Picture-in-Picture, synchronized captions, and direct chapter linking.
- **Audio Narration for Every Chapter**: `useChapterAudio.js` streams chapter audio via `expo-av` when `audioUrl` is provided and automatically falls back to verse-by-verse `expo-speech` narration with speed (`0.75x`–`1.5x`), sleep timer, and live verse highlighting.
- **Scripture Study Tools**: Highlight ink colors, bookmarks, personal reflection notes persisted with `@react-native-async-storage/async-storage`, Daylight/Parchment/Night themes, font sizing, reading plans, and instant keyword search.

## Setup
```bash
npm install
npx expo start
```
