export const AVATAR_PALETTE = [
  { name: "olive", light: "#887d4e", dark: "#b1a677" },
  { name: "terracotta", light: "#a8623f", dark: "#cf9575" },
  { name: "sage", light: "#6f8060", dark: "#9fb38c" },
  { name: "slate", light: "#5b6b73", dark: "#93a3ab" },
  { name: "ochre", light: "#a9832f", dark: "#d1b164" },
  { name: "plum", light: "#8a5a6b", dark: "#bb8fa0" },
] as const;

function hashString(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = (hash << 5) - hash + input.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

/** Deterministic avatar color for a person/user, hashed from a stable id or name. */
export function avatarColor(seed: string | number) {
  return AVATAR_PALETTE[hashString(String(seed)) % AVATAR_PALETTE.length];
}

/** Up to two initials from a display name, per the Visual Style avatar spec. */
export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}
