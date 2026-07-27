import { avatarColor, initials } from "@/lib/domain/avatar";
import { cn } from "@/lib/utils/cn";

export function Avatar({
  name,
  size = 32,
  className,
}: {
  name: string;
  size?: number;
  className?: string;
}) {
  const color = avatarColor(name);
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-pill font-semibold leading-none align-middle",
        className
      )}
      style={{
        width: size,
        height: size,
        fontSize: Math.max(10, size * 0.4),
        backgroundColor: `var(--avatar-${color.name})`,
        color: "var(--avatar-ink)",
      }}
    >
      {initials(name)}
    </span>
  );
}

/** Small stack of overlapping avatars for split transactions, per DESIGN.md. */
export function AvatarStack({
  names,
  size = 22,
  max = 3,
}: {
  names: string[];
  size?: number;
  max?: number;
}) {
  const shown = names.slice(0, max);
  const overflow = names.length - shown.length;
  return (
    <span className="inline-flex items-center">
      {shown.map((name, i) => (
        <span
          key={`${name}-${i}`}
          className="rounded-pill ring-2 ring-background"
          style={{ marginLeft: i === 0 ? 0 : -size * 0.35 }}
        >
          <Avatar name={name} size={size} />
        </span>
      ))}
      {overflow > 0 && (
        <span
          className="inline-flex items-center justify-center rounded-pill bg-secondary/40 font-semibold text-text ring-2 ring-background"
          style={{
            width: size,
            height: size,
            fontSize: Math.max(9, size * 0.35),
            marginLeft: -size * 0.35,
          }}
        >
          +{overflow}
        </span>
      )}
    </span>
  );
}
