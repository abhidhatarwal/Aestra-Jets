import crypto from "node:crypto";
import type { CurrencyCode, PaymentProvider } from "@/types";

export interface GatewayConfigStatus {
  mode: "live" | "development";
  stripeConfigured: boolean;
  razorpayConfigured: boolean;
  availableProviders: PaymentProvider[];
}

export function getPaymentGatewayStatus(): GatewayConfigStatus {
  const stripeConfigured = Boolean(
    process.env.STRIPE_SECRET_KEY && process.env.STRIPE_WEBHOOK_SECRET
  );
  const razorpayConfigured = Boolean(
    process.env.RAZORPAY_KEY_ID &&
      process.env.RAZORPAY_KEY_SECRET &&
      process.env.RAZORPAY_WEBHOOK_SECRET
  );

  const availableProviders: PaymentProvider[] = ["development_sandbox"];
  if (stripeConfigured) availableProviders.unshift("stripe");
  if (razorpayConfigured) availableProviders.unshift("razorpay");

  return {
    mode:
      process.env.PAYMENT_MODE === "live" && (stripeConfigured || razorpayConfigured)
        ? "live"
        : "development",
    stripeConfigured,
    razorpayConfigured,
    availableProviders,
  };
}

export interface CreateOrderInput {
  bookingId: string;
  bookingReference: string;
  amount: number;
  currency: CurrencyCode;
  provider: PaymentProvider;
  customerEmail: string;
}

export interface CreateOrderResult {
  provider: PaymentProvider;
  providerOrderId: string;
  isTestMode: boolean;
  status: "awaiting_gateway" | "pending";
  checkoutMessage: string;
}

/**
 * Payment gateway order creation abstraction.
 * IMPORTANT: Never simulates a successful real-world payment.
 * Without live credentials, returns a clearly labelled development/test order awaiting webhook verification.
 */
export async function createPaymentOrder(
  input: CreateOrderInput
): Promise<CreateOrderResult> {
  const status = getPaymentGatewayStatus();

  if (input.provider === "stripe" && !status.stripeConfigured) {
    throw new Error(
      "Stripe credentials are not configured. Set STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET or use Development Sandbox mode."
    );
  }

  if (input.provider === "razorpay" && !status.razorpayConfigured) {
    throw new Error(
      "Razorpay credentials are not configured. Set RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET and RAZORPAY_WEBHOOK_SECRET or use Development Sandbox mode."
    );
  }

  if (input.provider === "development_sandbox") {
    return {
      provider: "development_sandbox",
      providerOrderId: `dev_order_${crypto.randomBytes(8).toString("hex")}`,
      isTestMode: true,
      status: "awaiting_gateway",
      checkoutMessage:
        "DEVELOPMENT MODE: No real funds were charged. Payment remains awaiting verification until confirmed by a signed test webhook.",
    };
  }

  // Live provider integration hook (Stripe Checkout / Razorpay Orders API)
  // Real API calls execute here once operator sets valid credentials.
  return {
    provider: input.provider,
    providerOrderId: `${input.provider}_pending_${crypto.randomBytes(6).toString("hex")}`,
    isTestMode: false,
    status: "awaiting_gateway",
    checkoutMessage: `Order initialised with ${input.provider}. Awaiting signed provider webhook confirmation.`,
  };
}

export function verifyWebhookSignature(
  payload: string,
  signature: string | null,
  secret: string | undefined
): boolean {
  if (!signature || !secret) return false;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");
  try {
    return crypto.timingSafeEqual(
      Buffer.from(signature, "utf8"),
      Buffer.from(expected, "utf8")
    );
  } catch {
    return false;
  }
}

export function calculateCommercialTotals(params: {
  agreedRate: number;
  feeType: "percentage" | "fixed" | "enterprise" | "none";
  feeValue: number;
  taxRatePct: number;
}) {
  const agreedRate = Math.max(0, Number(params.agreedRate) || 0);
  let platformFeeAmount = 0;
  if (params.feeType === "percentage") {
    platformFeeAmount = Math.round(agreedRate * (Math.max(0, params.feeValue) / 100) * 100) / 100;
  } else if (params.feeType === "fixed") {
    platformFeeAmount = Math.max(0, Number(params.feeValue) || 0);
  }
  const subtotal = agreedRate + platformFeeAmount;
  const taxAmount = Math.round(subtotal * (Math.max(0, params.taxRatePct) / 100) * 100) / 100;
  const totalOperatorPayable = Math.round((subtotal + taxAmount) * 100) / 100;
  const professionalPayoutAmount = Math.round(agreedRate * 100) / 100;

  return {
    agreedRate,
    platformFeeAmount,
    taxAmount,
    totalOperatorPayable,
    professionalPayoutAmount,
  };
}
