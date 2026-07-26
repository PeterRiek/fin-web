import { Logo } from "@/components/ui/logo";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-0 flex-1 items-center justify-center overflow-y-auto px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex items-center justify-center text-primary">
          <Logo className="h-8 w-auto" />
        </div>
        {children}
      </div>
    </div>
  );
}
