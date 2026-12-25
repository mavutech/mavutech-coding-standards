# React Native / Expo Standards
# Mavutech Engineering — docs/standards/react-native.md

---

## Stack
- React Native with Expo (managed or bare workflow — detect per project)
- TypeScript preferred — detect per project and confirm if unclear
- Functional components only — no class components

---

## Component Rules

### Structure of every component file
```tsx
// 1. Imports (external first, internal second, styles last)
import React, { useCallback, useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { useAppDispatch, useAppSelector } from '@/hooks/redux';
import { styles } from './ComponentName.styles';

// 2. Types
interface Props {
  title: string;
  onPress: () => void;
}

// 3. Component (JSDoc required)
/**
 * Displays a labeled action button for primary user interactions.
 *
 * @param {string} props.title - Button label text (localized)
 * @param {Function} props.onPress - Callback fired on press
 * @returns {JSX.Element}
 */
export const ComponentName = ({ title, onPress }: Props): JSX.Element => {
  // hooks first
  // derived state second
  // handlers third
  // render last
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
    </View>
  );
};
```

### Component rules
- One component per file
- Max 200 lines per component — split if approaching this
- No inline styles — all styles in a companion `.styles.ts` file
- Use `Pressable` over `TouchableOpacity`
- All text must go through the localization library — no hardcoded strings
- Use `KeyboardAvoidingView` on all forms
- All images must have `accessibilityLabel`

---

## Styling

```ts
// ComponentName.styles.ts
import { StyleSheet } from 'react-native';
import { colors, spacing, typography } from '@/theme';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: spacing.md,
  },
  title: {
    ...typography.heading1,
    color: colors.text.primary,
  },
});
```

- All colors, spacing, and typography come from the theme file
- No hardcoded hex values or pixel values in component style files
- StyleSheet.create() always — never plain objects

---

## Hooks

- Custom hooks live in `features/[feature]/hooks/`
- Prefix all custom hooks with `use`
- JSDoc required on every hook
- Hooks handle logic — components handle rendering only

```ts
/**
 * Manages user authentication state and sign-out action.
 *
 * @returns {{ user: User | null, signOut: () => void, loading: boolean }}
 */
export const useAuth = () => {
  // implementation
};
```

---

## Navigation

- React Navigation — detect version per project
- All route names defined as constants in `src/navigation/routes.ts`
- Never use string literals for route names inline
- Type all navigation props

```ts
// routes.ts
export const ROUTES = {
  HOME: 'Home',
  SETTINGS: 'Settings',
  PROFILE: 'Profile',
} as const;
```

---

## Performance

- Wrap expensive components in `React.memo` only when profiling shows a need
- Use `useCallback` for handlers passed as props
- Use `useMemo` for expensive derived values only
- Always use `FlatList` over `ScrollView` for lists of unknown length
- Set `keyExtractor` on every FlatList
- Set `initialNumToRender` and `maxToRenderPerBatch` on large lists

---

## Error Boundaries

- Every screen-level component must be wrapped in an Error Boundary
- Provide a user-facing fallback UI — never let a blank screen show

---

## Expo Specific

- Use `expo-constants` for environment config — never hardcode
- Use `expo-secure-store` for sensitive data — never AsyncStorage for tokens
- Target both iOS and Android on every feature — no platform-only assumptions
- Test on both simulators before marking complete

---

## Security (React Native / Expo Specific)

- **Token storage:** Let the supported identity SDK manage its tokens with an approved persistence policy; do not duplicate them in app storage. Use platform secure storage for app-owned secrets that must persist, and minimize cached sensitive records.
- **Deep links:** Validate all incoming deep link URLs before processing — never trust scheme params blindly
- **API keys:** Never bundle server credentials; client build environment variables are extractable too. Public Firebase client configuration is not a secret and does not grant data access.
- **Certificate pinning:** Implement for any endpoint handling financial or health data
- **Device integrity:** Evaluate supported native attestation and its device limitations; do not assume expo-device is a complete jailbreak/root detector. Integrity signals supplement server authorization.
- **Screenshot prevention:** Disable screenshots on screens displaying sensitive data (payment info, PII)
- **Build hardening:** Use appropriate production build settings. Hermes, minification and obfuscation are not authorization controls or a way to protect bundled secrets.
- **Dependency audit:** Run `npm audit` before every production release
- **No eval:** Never use `eval` or dynamic `Function()` — especially dangerous in RN's JS context
- **User input:** Validate client input for usability and render untrusted content safely; the backend independently validates allowed fields and operations
- **Error messages:** Never display raw server error messages or stack traces to the user

## Security integration boundary (mobile)

Follow [Security](security.md), [Axios](axios.md) for API clients, [Firebase data access](firebase-data-access.md) where applicable, and [AI security](ai-security.md) for assistants. Keep client adapters in the existing API/services layer and lifecycle logic in appropriate hooks; do not introduce a new security service or duplicate backend authorization in the UI.

- Initialize the selected identity/App Check SDKs before protected calls. Use approved persistence and clear sensitive views/subscriptions on logout or workspace change. Treat attestation failures distinctly from sign-in failures.
- Client validation, hidden buttons and route guards provide user experience only. Server/database checks must reject unauthorized actions even if those controls are bypassed.
- Read only permitted fields/records, constrain subscriptions and prevent late responses from displaying another workspace's data. Define offline-cache behavior and revocation limits.
- Keep server secrets out of bundles and public environment variables. Validate deep links/redirect destinations, render untrusted content safely and redact telemetry.
- Verify the permitted path plus wrong-user/workspace, failed-attestation and stale-session behavior on supported platforms. SDK initialization or a successful bundle is not enforcement evidence.
