"use client";
import { useContext } from "react";
import { EventCatalogContext } from "../components/EventCatalogProvider";
export function useEventCatalog() {
  const context = useContext(EventCatalogContext);
  if (!context) throw new Error("EventCatalogProvider is required");
  return context;
}
