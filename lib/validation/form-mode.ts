/**
 * Validate on blur, then re-validate on every keystroke — so a mistake surfaces
 * the moment a field is left, not only after the user has hit Submit and had
 * to scroll back up to find what's wrong.
 */
export const LIVE_VALIDATION = {
  mode: "onTouched",
  reValidateMode: "onChange",
} as const;
