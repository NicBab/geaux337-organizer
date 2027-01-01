"use client";
import { useMemo, useState } from "react";
import type { TableSort } from "@/lib/table-sort";
import { Search, X, RefreshCw } from "lucide-react";
import { PageHeading } from "@/components/layout/PageHeading";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Card } from "@/components/ui/Card";
import { useEventCategories } from "../hooks/useEventCategories";
import { useEventCatalog } from "../hooks/useEventCatalog";
import { useDuplicateEvent } from "../hooks/useDuplicateEvent";
import { EventTable } from "./EventTable";
export function EventListPage() {
  const { events, unavailable, loading, error, busy, refresh } =
    useEventCatalog();
  const duplication = useDuplicateEvent();
  const { categories, categoriesError, refreshCategories } =
    useEventCategories();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [category, setCategory] = useState("all");
  const [order, setOrder] = useState<TableSort>({
    column: "date",
    direction: "asc",
  });
  const filtered = useMemo(
    () =>
      events.filter(
        (event) =>
          (status === "all" || event.status === status) &&
          (category === "all" || event.category === category) &&
          `${event.title} ${event.city} ${event.venue_name}`
            .toLowerCase()
            .includes(search.trim().toLowerCase()),
      ),
    [events, search, status, category],
  );
  return (
    <>
      <PageHeading
        title="Events"
        description="Manage event listings and track their publication status."
        actions={
          <Button
            variant="outline"
            onClick={() => {
              refresh();
              refreshCategories();
            }}
            disabled={busy || loading}
          >
            <RefreshCw className="size-4" /> Refresh
          </Button>
        }
      />
      <Card>
        {categoriesError && (
          <p role="alert" className="px-4 pt-4 text-sm text-destructive">
            {categoriesError}{" "}
            <button
              type="button"
              className="underline"
              onClick={refreshCategories}
            >
              Retry
            </button>
          </p>
        )}
        {error && (
          <p role="alert" className="px-4 pt-4 text-sm text-destructive">
            {error}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-2 p-4">
          <div className="relative min-w-[170px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              aria-label="Search events"
              placeholder="Search events, venues…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-10 rounded-xl bg-card pl-9"
            />
          </div>
          <Select
            aria-label="Filter status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="all">All statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="pending_review">In review</option>
            <option value="cancelled">Cancelled</option>
            <option value="rejected">Rejected</option>
            <option value="unpublished">Unpublished</option>
            <option value="passed">Passed</option>
            <option value="archived">Archived</option>
          </Select>
          <Select
            aria-label="Filter category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="all">All categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.label}
              </option>
            ))}
          </Select>
          <Select
            aria-label="Sort events"
            value={order.column + ":" + order.direction}
            onChange={(e) => {
              const [column, direction] = e.target.value.split(":");
              setOrder({
                column,
                direction: direction === "desc" ? "desc" : "asc",
              });
            }}
          >
            {[
              ["date", "Date"],
              ["title", "Name"],
              ["status", "Status"],
              ["ticketing", "Ticketing"],
              ["views", "Views"],
            ].map(([column, label]) => (
              <optgroup key={column} label={label}>
                <option value={column + ":asc"}>{label} ↑</option>
                <option value={column + ":desc"}>{label} ↓</option>
              </optgroup>
            ))}
          </Select>
          {(search || status !== "all" || category !== "all") && (
            <Button
              variant="ghost"
              onClick={() => {
                setSearch("");
                setStatus("all");
                setCategory("all");
              }}
            >
              <X className="h-4 w-4" />
              Clear
            </Button>
          )}
        </div>
        <div className="px-4 pb-3 text-xs text-muted-foreground">
          {unavailable
            ? loading
              ? "Loading events…"
              : "Unable to load events"
            : `${filtered.length} of ${events.length} events`}
        </div>
        {duplication.error && (
          <p role="alert" className="px-4 pb-3 text-sm text-destructive">
            {duplication.error}
          </p>
        )}
        {!unavailable && (
          <EventTable
            events={filtered}
            sort={order}
            onSort={setOrder}
            onDuplicate={(event) => void duplication.copy(event)}
            duplicateDisabled={duplication.disabled}
          />
        )}
      </Card>
    </>
  );
}
