import type { ReactNode } from "react";
import { WorkspaceShell } from "@/components/layout/WorkspaceShell";
import { EventCatalogProvider } from "@/features/events/components/EventCatalogProvider";
import { getEventCatalog } from "@/features/events/api/event-catalog";
export default async function Layout({ children }: { children: ReactNode }) {
  const catalog = await getEventCatalog();
  return (
    <EventCatalogProvider catalog={catalog}>
      <WorkspaceShell preview={catalog.preview}>{children}</WorkspaceShell>
    </EventCatalogProvider>
  );
}
