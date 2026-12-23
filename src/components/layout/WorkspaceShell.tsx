"use client";
import { useEffect, useState, type ReactNode } from "react";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
export function WorkspaceShell({
  children,
  preview,
}: {
  children: ReactNode;
  preview: boolean;
}) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    function close(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);
  return (
    <div className="min-h-dvh bg-background">
      <div className="fixed inset-y-0 left-0 z-40 hidden lg:block">
        <Sidebar preview={preview} />
      </div>
      {open && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Workspace menu"
        >
          <button
            type="button"
            aria-label="Dismiss menu"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-black/45"
          />
          <div className="relative h-full w-fit">
            <Sidebar
              preview={preview}
              onNavigate={() => setOpen(false)}
              onClose={() => setOpen(false)}
            />
          </div>
        </div>
      )}
      <div className="min-w-0 lg:ml-[246px]">
        <Topbar onMenu={() => setOpen(true)} />
        {preview ? (
          <div className="border-b border-border bg-brand-soft px-5 py-2 text-center text-xs font-medium text-brand">
            Event and metrics preview · Team membership and invitations are live
          </div>
        ) : (
          <div className="border-b border-border bg-muted px-5 py-2 text-center text-xs text-muted-foreground">
            Event management, team membership and engagement analytics are live.
            Native ticketing remains in development.
          </div>
        )}
        <main className="mx-auto max-w-[1480px] px-4 py-6 sm:px-7 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
