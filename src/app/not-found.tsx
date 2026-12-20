import Link from "next/link";
import { buttonClass } from "@/components/ui/Button";
export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-3 bg-background px-8 text-center">
      <h1 className="text-xl font-semibold">Page unavailable</h1>
      <p className="text-sm text-muted-foreground">
        This page or event could not be found.
      </p>
      <Link href="/" className={buttonClass()}>
        Back to dashboard
      </Link>
    </div>
  );
}
