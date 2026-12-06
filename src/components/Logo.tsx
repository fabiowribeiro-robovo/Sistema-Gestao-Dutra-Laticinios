import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={cn("size-9", className)}>
      <rect width="64" height="64" rx="14" className="fill-sidebar-primary" />
      <path
        d="M32 12c8 10 14 17 14 26a14 14 0 0 1-28 0c0-9 6-16 14-26z"
        className="fill-sidebar"
      />
    </svg>
  );
}
