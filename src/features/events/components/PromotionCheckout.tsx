"use client";

import { useAuth } from "@clerk/nextjs";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import {
  getPromotionCheckout,
  startPromotionCheckout,
  type PromotionCheckoutStatus,
} from "../api/event-catalog";
import type { OrganizerEvent, PromotionPlanId } from "../events.types";
import { getPromotionPlan, promotionPrice } from "../event-promotions";

export function PromotionCheckout({
  event,
  plan,
  disabled,
}: {
  event: OrganizerEvent;
  plan: PromotionPlanId;
  disabled: boolean;
}) {
  const { getToken } = useAuth();
  const { id, organizationId } = event;
  const [status, setStatus] = useState<PromotionCheckoutStatus | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const writing = useRef(false);
  const [revision, setRevision] = useState(0);
  const grantStatus = event.promotionGrant?.status;
  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let attempts = 0;
    const returned = new URLSearchParams(window.location.search).get(
      "promotion",
    );
    async function load() {
      try {
        const result = await getPromotionCheckout(await getToken(), {
          id,
          organizationId,
        });
        if (!active) return;
        setStatus(result);
        // Reload once to get the event's authoritative grant, not just the
        // payment status. Never consider the return URL proof of payment.
        if (
          result.reconciled ||
          (returned === "returned" &&
            result.order?.status === "FULFILLED" &&
            grantStatus !== "ACTIVE")
        ) {
          window.location.replace(window.location.pathname);
          return;
        }
        if (returned === "retry")
          setError(
            result.enabled
              ? "Event saved. Checkout could not open. Retry below."
              : "Event saved. Stripe checkout is not enabled.",
          );
        else if (returned === "cancelled")
          setError(
            "Checkout cancelled. Your event remains published; resume the payment when ready.",
          );
        if (
          returned === "returned" &&
          result.order?.status === "PENDING" &&
          ++attempts < 4
        ) {
          timer = setTimeout(() => void load(), 4000);
        }
      } catch {
        if (active)
          setError("Promotion checkout status unavailable. Refresh to retry.");
      }
    }
    void load();
    return () => {
      active = false;
      if (timer) clearTimeout(timer);
    };
  }, [getToken, id, organizationId, revision, grantStatus]);
  async function checkout() {
    if (writing.current) return;
    writing.current = true;
    setBusy(true);
    setError("");
    try {
      const result = await startPromotionCheckout(
        await getToken(),
        event,
        plan,
      );
      window.location.assign(result.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to open checkout.");
      setRevision((value) => value + 1);
      setBusy(false);
      writing.current = false;
    }
  }
  if (!status?.enabled)
    return error ? (
      <p className="text-xs text-muted-foreground" role="status">
        {error}
      </p>
    ) : null;
  const order = status.order;
  const selected = getPromotionPlan(plan);
  const pending = order?.status === "PENDING";
  const different = pending && order.plan !== plan.toUpperCase();
  const review = order?.status === "REVIEW_REQUIRED";
  const revoked = event.promotionGrant?.status === "REVOKED";
  return (
    <Card className="space-y-3 p-4">
      <h2 className="text-sm font-semibold">
        Promotion checkout{" "}
        <span className="font-normal text-muted-foreground">
          · {status.sandbox ? "Sandbox" : "Live"}
        </span>
      </h2>
      <p className="text-xs text-muted-foreground">
        {status.sandbox
          ? "Test payments only."
          : "Real card payments. Confirm your purchase on Stripe."}{" "}
        Placements end when the purchased period or event ends, whichever comes
        first.
      </p>
      {order && (
        <p className="text-sm" role="status">
          {order.status === "FULFILLED"
            ? revoked
              ? "Payment verified, but the promotion was revoked. Contact Geaux337 support."
              : status.sandbox
                ? "Test payment verified."
                : "Payment verified."
            : order.status === "PENDING"
              ? "Awaiting checkout or payment confirmation."
              : order.status === "REVIEW_REQUIRED"
                ? "Payment received; promotion requires support review."
                : "Previous checkout expired."}
        </p>
      )}
      {revoked && (
        <p className="text-xs text-muted-foreground" role="status">
          This promotion was revoked. Contact Geaux337 before purchasing again.
        </p>
      )}
      {different && (
        <p className="text-xs text-muted-foreground">
          Select the previous plan to finish the pending checkout.
        </p>
      )}
      {error && (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          disabled={
            disabled ||
            busy ||
            !event.promotionEligible ||
            event.promotionGrant?.status === "ACTIVE" ||
            event.promotionGrant?.status === "INACTIVE" ||
            revoked ||
            plan === "standard" ||
            different ||
            review
          }
          onClick={checkout}
        >
          {busy
            ? "Opening checkout…"
            : pending
              ? "Resume checkout"
              : (status.sandbox ? "Test checkout · " : "Checkout · ") +
                promotionPrice(selected.cents)}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => window.location.reload()}
        >
          Refresh status
        </Button>
      </div>
    </Card>
  );
}
