export type Payment = {
  id: string;
  eventId: string;
  event: string;
  organization: string;
  plan: string;
  status: string;
  amountCents: number;
  currency: string;
  createdAt: string;
  paidAt: string | null;
  refundedCents: number;
  pendingRefundCents: number;
  disputed: boolean;
  reconciledAt: string | null;
  receiptUrl: string | null;
  promotion: {
    startsAt: string;
    endsAt: string;
    revokedAt: string | null;
  } | null;
  refundStatus: string | null;
  feeCents?: number | null;
  reviewReason?: string | null;
  stripePaymentIntentId?: string | null;
  stripeSessionId?: string | null;
  stripeRefundId?: string | null;
  refundReason?: string | null;
  refundRequestedAt?: string | null;
};
export type PaymentPage = {
  records: Payment[];
  total: number;
  page: number;
  pageSize: number;
  sandbox: boolean;
  providerEnabled: boolean;
  metrics?: {
    grossCents: number;
    paidCount: number;
    refundedCents: number;
    pendingRefundCents: number;
    feeCents: number | null;
    netCents: number | null;
    unreconciledFees: number;
    plans: {
      plan: string;
      grossCents: number;
      refundedCents: number;
      count: number;
    }[];
  };
};
export const plans: Record<string, string> = {
  CATEGORY_1D: "Category priority · 24h",
  CATEGORY_3D: "Category priority · 3 days",
  CATEGORY_7D: "Category priority · 7 days",
  HOMEPAGE_1D: "Homepage featured · 24h",
};
export const statuses: Record<string, string> = {
  FULFILLED: "Paid",
  PENDING: "Pending",
  EXPIRED: "Expired",
  REVIEW_REQUIRED: "Review required",
  REFUNDED: "Refunded",
  PARTIAL: "Partially refunded",
  DISPUTED: "Disputed",
  REFUND_PENDING: "Refund pending",
};
export function paymentStatus(p: Payment) {
  return p.disputed
    ? "DISPUTED"
    : p.refundedCents === p.amountCents && p.paidAt
      ? "REFUNDED"
      : p.pendingRefundCents ||
          ["REQUESTED", "pending", "requires_action", "unknown"].includes(
            p.refundStatus ?? "",
          )
        ? "REFUND_PENDING"
        : p.refundedCents
          ? "PARTIAL"
          : p.status;
}
export const money = (n: number | null | undefined, currency = "usd") =>
  n == null
    ? "—"
    : new Intl.NumberFormat("en-US", { style: "currency", currency }).format(
        n / 100,
      );
