import api from "./api";
import {
  SubscriptionStatusResponse,
  PlanConfig,
  PlanId,
  BillingCycle,
  Invoice,
} from "../types";

export interface CreateOrderResponse {
  success: boolean;
  order: {
    id: string;
    entity: string;
    amount: number;
    currency: string;
    receipt: string;
    status: string;
  };
  planId: PlanId;
  price: number;
  billingCycle: BillingCycle;
  key: string;
}

export interface VerifyPaymentPayload {
  razorpay_order_id?: string;
  razorpay_payment_id?: string;
  razorpay_signature?: string;
  planId: PlanId;
  billingCycle?: BillingCycle;
  paymentMethod?: string;
  utrNumber?: string;
}

export interface VerifyPaymentResponse {
  success: boolean;
  message: string;
  subscription: unknown;
  invoice: Invoice;
}

// Fetch subscription status & live usage quotas
export const getSubscriptionStatus = async (): Promise<SubscriptionStatusResponse> => {
  const response = await api.get<SubscriptionStatusResponse>("/billing/subscription");
  return response.data;
};

// Fetch all 4 plans with features & pricing
export const getPlans = async (): Promise<{ success: boolean; plans: PlanConfig[] }> => {
  const response = await api.get<{ success: boolean; plans: PlanConfig[] }>("/billing/plans");
  return response.data;
};

// Create Razorpay Checkout order
export const createRazorpayOrder = async (
  planId: PlanId,
  billingCycle: BillingCycle = "monthly"
): Promise<CreateOrderResponse> => {
  const response = await api.post<CreateOrderResponse>("/billing/create-order", {
    planId,
    billingCycle,
  });
  return response.data;
};

// Verify payment signature & upgrade plan
export const verifyPayment = async (
  paymentData: VerifyPaymentPayload
): Promise<VerifyPaymentResponse> => {
  const response = await api.post<VerifyPaymentResponse>("/billing/verify-payment", paymentData);
  return response.data;
};

// Direct plan change (upgrade / downgrade)
export const changePlan = async (
  planId: PlanId
): Promise<{ success: boolean; message: string; subscription: unknown }> => {
  const response = await api.post<{ success: boolean; message: string; subscription: unknown }>(
    "/billing/change-plan",
    { planId }
  );
  return response.data;
};

// Invoices history
export const getInvoices = async (): Promise<{ success: boolean; invoices: Invoice[] }> => {
  const response = await api.get<{ success: boolean; invoices: Invoice[] }>("/billing/invoices");
  return response.data;
};

// Dynamically load Razorpay standard checkout script
export const loadRazorpayScript = (): Promise<boolean> => {
  return new Promise((resolve) => {
    if (typeof window !== "undefined" && (window as unknown as { Razorpay?: unknown }).Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

