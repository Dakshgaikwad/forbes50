import axios from "axios";

const CASHFREE_CLIENT_ID = process.env.CASHFREE_CLIENT_ID || "";
const CASHFREE_CLIENT_SECRET = process.env.CASHFREE_CLIENT_SECRET || "";
const CASHFREE_ENVIRONMENT = process.env.CASHFREE_ENVIRONMENT || "sandbox";
const CASHFREE_API_VERSION = process.env.CASHFREE_API_VERSION || "2023-08-01";

const BASE_URL =
  CASHFREE_ENVIRONMENT === "production"
    ? "https://api.cashfree.com/pg"
    : "https://sandbox.cashfree.com/pg";

export const cashfreeApi = axios.create({
  baseURL: BASE_URL,
  headers: {
    "x-api-version": CASHFREE_API_VERSION,
    "x-client-id": CASHFREE_CLIENT_ID,
    "x-client-secret": CASHFREE_CLIENT_SECRET,
    "Content-Type": "application/json",
  },
});

export async function createSubscriptionOrder(
  customerId: string,
  customerEmail: string,
  customerPhone: string,
  planId: string,
  amount: number
) {
  const orderId = `order_${Date.now()}_${customerId}`;
  const { data } = await cashfreeApi.post("/orders", {
    order_id: orderId,
    order_amount: amount,
    order_currency: "USD", // Or INR based on configuration
    customer_details: {
      customer_id: customerId,
      customer_email: customerEmail,
      customer_phone: customerPhone || "9999999999",
    },
    order_meta: {
      return_url: `${process.env.SITE_URL || "https://www.forbes50.com"}/account?order_id={order_id}`,
    },
    order_tags: {
      plan_id: planId,
    },
  });
  return data;
}

export async function verifyOrder(orderId: string) {
  const { data } = await cashfreeApi.get(`/orders/${orderId}`);
  return data;
}
