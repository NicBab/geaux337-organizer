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
  const [status, setStatus] = useState<PromotionCheckoutStatus | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const writing = useRef(false);
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    let active = true;
    void getToken()
      .then((token) => getPromotionCheckout(token, event))
      .then((result) => {
        if (active) setStatus(result);
      })
      .catch(() => {
        if (active)
          setError("Promotion checkout status unavailable. Refresh to retry.");
      });
    return () => {
      active = false;
    };
  }, [getToken, event, revision]);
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
      const url = new URL(result.url);
      if (url.origin !== "https://checkout.stripe.com")
        throw new Error("Invalid checkout destination.");
      window.location.assign(url.href);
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
  return (
    <Card className="space-y-3 p-4">
      <h2 className="text-sm font-semibold">
        Promotion checkout{" "}
        <span className="font-normal text-muted-foreground">· Sandbox</span>
      </h2>
      <p className="text-xs text-muted-foreground">
        Test payments only. Placements end when the purchased period or event
        ends, whichever comes first.
      </p>
      {order && (
        <p className="text-sm" role="status">
          {order.status === "FULFILLED"
            ? "Test payment verified."
            : order.status === "PENDING"
              ? "Awaiting checkout or payment confirmation."
              : order.status === "REVIEW_REQUIRED"
                ? "Payment received; promotion requires support review."
                : "Previous checkout expired."}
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
              : "Test checkout · " + promotionPrice(selected.cents)}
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
