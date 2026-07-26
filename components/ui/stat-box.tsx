export function StatBox({
  value,
  label,
}: {
  value: string | number;
  label: string;
}) {
  return (
    <div className="rounded-md border border-secondary/40 bg-background px-4 py-2.5">
      <p className="text-xl font-semibold leading-tight text-text">{value}</p>
      <p className="text-sm text-secondary">{label}</p>
    </div>
  );
}
