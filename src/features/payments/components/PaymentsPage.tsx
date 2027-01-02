"use client";
import { useState } from "react";
import { PageHeading } from "@/components/layout/PageHeading";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { SortableTableHeader } from "@/components/ui/SortableTableHeader";
import type { TableSort } from "@/lib/table-sort";
import {
  money,
  paymentStatus,
  plans,
  statuses,
  type PaymentPage,
} from "../payments.types";
import { useAuthorizedPage } from "@/features/auth/api/useAuthorizedPage";

export function PaymentsPage() {
  const [search, setSearch] = useState(""),
    [status, setStatus] = useState("all"),
    [plan, setPlan] = useState("all"),
    [from, setFrom] = useState(""),
    [to, setTo] = useState(""),
    [page, setPage] = useState(1);
  const [sort, setSort] = useState<TableSort>({
    column: "createdAt",
    direction: "desc",
  });
  const params = new URLSearchParams({
    search,
    status,
    plan,
    page: String(page),
    sort: sort.column,
    direction: sort.direction,
    ...(from ? { from } : {}),
    ...(to ? { to } : {}),
  });
  const path = "payments/mine?" + params.toString();
  const { data, error, loading, refresh } =
    useAuthorizedPage<PaymentPage>(path);
  const invalid = !!from && !!to && from > to;

  const columns = [
    ["createdAt", "Date"],
    ["event", "Event"],
    ["organization", "Organizer"],
    ["plan", "Promotion"],
    ["status", "Status"],
    ["amountCents", "Amount"],
    ["refundedCents", "Refunded"],
  ];
  return (
    <>
      <PageHeading
        title="Purchase history"
        description="Review promotion purchases and receipts for organizations you own."
      />
      <Card className="mb-4 p-4 text-sm text-muted-foreground">
        <strong className="text-foreground">
          {data
            ? data.sandbox
              ? "Sandbox payments"
              : "Live payments"
            : "Stripe payments"}
        </strong>{" "}
        · Promotional purchases only. Native ticketing is not available.{" "}
        {data && !data.providerEnabled
          ? " Stripe administration is not configured."
          : ""}
      </Card>

      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-end gap-3 p-4">
          <label className="min-w-48 flex-1 text-xs font-medium">
            Search
            <Input
              value={search}
              placeholder="Event or organizer"
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </label>
          <label className="text-xs font-medium">
            Status
            <Select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
            >
              <option value="all">All statuses</option>
              {Object.entries(statuses).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </Select>
          </label>
          <label className="text-xs font-medium">
            Plan
            <Select
              value={plan}
              onChange={(e) => {
                setPlan(e.target.value);
                setPage(1);
              }}
            >
              <option value="all">All plans</option>
              {Object.entries(plans).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </Select>
          </label>
          <label className="text-xs font-medium">
            From (UTC)
            <Input
              type="date"
              value={from}
              onChange={(e) => {
                setFrom(e.target.value);
                setPage(1);
              }}
            />
          </label>
          <label className="text-xs font-medium">
            To (UTC)
            <Input
              type="date"
              value={to}
              onChange={(e) => {
                setTo(e.target.value);
                setPage(1);
              }}
            />
          </label>
          <Button
            variant="outline"
            onClick={() => {
              setSearch("");
              setStatus("all");
              setPlan("all");
              setFrom("");
              setTo("");
              setPage(1);
            }}
          >
            Clear
          </Button>
          <Button variant="outline" onClick={refresh}>
            Refresh
          </Button>
        </div>
        {invalid && (
          <p role="alert" className="px-4 pb-3 text-sm">
            From date must precede to date.
          </p>
        )}

        {error && (
          <p role="alert" className="p-4 text-sm">
            {error}
          </p>
        )}
        {loading && (
          <p role="status" className="p-4 text-sm text-muted-foreground">
            Loading payments…
          </p>
        )}
        {data && !invalid && (
          <>
            <div className="overflow-x-auto">
              <table
                className="w-full min-w-[760px] border-collapse text-left text-[13px]"
                aria-label="Promotion payments"
              >
                <thead className="border-y border-border bg-muted/40 text-xs text-muted-foreground">
                  <tr>
                    {columns.map(([id, title]) => (
                      <SortableTableHeader
                        key={id}
                        column={id}
                        title={title}
                        sort={sort}
                        onSort={(next) => {
                          setSort(next);
                          setPage(1);
                        }}
                      />
                    ))}
                    <th scope="col" className="px-4 py-3">
                      Details
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {data.records.map((r) => (
                    <tr key={r.id}>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {new Date(r.createdAt).toLocaleDateString("en-US", {
                          timeZone: "America/Chicago",
                        })}
                      </td>
                      <td className="px-4 py-3 font-medium">{r.event}</td>
                      <td className="px-4 py-3">{r.organization}</td>
                      <td className="px-4 py-3">{plans[r.plan] ?? r.plan}</td>
                      <td className="px-4 py-3">
                        {statuses[paymentStatus(r)] ?? r.status}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {money(r.amountCents, r.currency)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {money(r.refundedCents, r.currency)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="space-y-1 whitespace-nowrap text-xs">
                          {r.promotion && (
                            <p>
                              {r.promotion.revokedAt
                                ? "Revoked"
                                : "Ends " +
                                  new Date(r.promotion.endsAt).toLocaleString(
                                    "en-US",
                                    { timeZone: "America/Chicago" },
                                  )}
                            </p>
                          )}
                          {r.receiptUrl && (
                            <a
                              className="font-semibold text-brand"
                              href={r.receiptUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              Receipt
                            </a>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {!data.records.length && (
              <p className="p-8 text-center text-sm text-muted-foreground">
                No matching payment records.
              </p>
            )}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border p-4 text-sm">
              <span>
                {data.total} payments · Page {page} of{" "}
                {Math.max(1, Math.ceil(data.total / data.pageSize))}
              </span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  disabled={page * data.pageSize >= data.total}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          </>
        )}
      </Card>
    </>
  );
}
