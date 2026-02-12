# Specification

## Summary
**Goal:** Apply a cohesive “warm sunrise gradient with layered wave shapes” theme (based on the uploaded reference image) across the entire app UI.

**Planned changes:**
- Define global design tokens (CSS variables) and Tailwind theme mappings for background/surfaces, primary/secondary/accent, muted, border, and ring colors to match the uploaded warm/cool wave palette in both light and dark modes.
- Add a reusable layout-level background treatment (gradient/wave background layer) so all routes inherit the same themed backdrop without per-page duplication.
- Update key screens/components to use the new tokens consistently: OnboardingPage, MatchingPage, ChatRoomPage, MessageList, and InactivityPrompt (buttons, inputs, cards, alerts, badges, and containers).
- Add and reference generated static theme image assets under `frontend/public/assets/generated` for optional/background layering while keeping UI performance smooth (especially in chat scrolling).

**User-visible outcome:** The app’s onboarding, matching, and chat experiences share a consistent warm-wave visual style (including light/dark modes) with readable, accessible content surfaces layered on top of a themed background.
