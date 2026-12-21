"use client";
import { useState } from "react";
import { CheckCircle2, AlertCircle, ScanLine, XCircle } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { formatTime } from "@/lib/dates";
import type { CheckInEvent, ScanResult } from "../tickets.types";

const resultLabels: Record<ScanResult["status"], string> = {
  accepted: "Sample ticket accepted",
  already_used: "Already checked in",
  wrong_event: "Wrong event or organization",
  invalid: "Invalid ticket code",
  refunded: "Refunded ticket",
};
export function TicketScanner({
  event,
  result,
  onScan,
}: {
  event: CheckInEvent;
  result: ScanResult | null;
  onScan: (code: string) => void;
}) {
  const [code, setCode] = useState("");
  const sample =
    event.tickets.find((ticket) => ticket.status === "valid") ??
    event.tickets[0];
  const Icon =
    result?.status === "accepted"
      ? CheckCircle2
      : result?.status === "already_used"
        ? AlertCircle
        : XCircle;
  return (
    <Card className="overflow-hidden">
      <div className="border-b border-border p-4">
        <h2 className="text-base font-semibold">Scan tickets</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          {event.title} · Sample admission test
        </p>
      </div>
      <div className="p-4">
        <div className="relative grid aspect-[16/10] place-items-center overflow-hidden rounded-2xl bg-neutral-950 text-white">
          <div className="relative grid aspect-square w-[40%] max-w-32 place-items-center rounded-2xl border-2 border-white/75">
            <ScanLine className="size-12 text-white/80" />
            <span className="absolute inset-x-2 top-1/2 h-px bg-emerald-400 shadow-[0_0_12px_#34d399]" />
          </div>
          <span className="absolute inset-x-0 bottom-3 text-center text-xs text-white/70">
            Camera preview · not connected
          </span>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
          Use the code shown in a sample customer ticket, or load a sample code.
          Live camera decoding and server redemption are not connected.
        </p>
        <form
          className="mt-4 space-y-3"
          onSubmit={(submission) => {
            submission.preventDefault();
            if (code.trim()) onScan(code);
          }}
        >
          <Label htmlFor="scan-code">Ticket code</Label>
          <Input
            id="scan-code"
            value={code}
            onChange={(input) => setCode(input.target.value)}
            placeholder="GEAUX-PREVIEW-A1"
            autoComplete="off"
            maxLength={120}
            className="h-11"
          />
          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="outline"
              disabled={!sample}
              onClick={() => setCode(sample?.code ?? "")}
            >
              Load sample code
            </Button>
            <Button type="submit" disabled={!code.trim()}>
              <ScanLine className="size-4" /> Simulate scan
            </Button>
          </div>
        </form>
        {result && (
          <div
            role="status"
            className={`mt-4 flex items-start gap-3 rounded-xl border p-3 ${result.status === "accepted" ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : result.status === "already_used" ? "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300" : "border-destructive/25 bg-destructive/10 text-destructive"}`}
          >
            <Icon className="mt-0.5 size-5 shrink-0" />
            <div className="min-w-0">
              <p className="text-sm font-semibold">
                {resultLabels[result.status]}
              </p>
              <p className="mt-1 break-all text-xs">{result.code}</p>
              {result.checkedInAt && (
                <p className="mt-1 text-xs">
                  Check-in at {formatTime(result.checkedInAt)}
                </p>
              )}
              <p className="mt-1 text-xs">
                Preview only. No live admission recorded.
              </p>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
