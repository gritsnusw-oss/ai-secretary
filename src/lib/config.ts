/**
 * True once the AI backend (Cloud Functions or similar) is deployed.
 * Set EXPO_PUBLIC_AI_ENABLED=true in .env / Netlify when it is. Until then the phone files notes by itself.
 */
export const AI_ENABLED = process.env.EXPO_PUBLIC_AI_ENABLED === 'true';
