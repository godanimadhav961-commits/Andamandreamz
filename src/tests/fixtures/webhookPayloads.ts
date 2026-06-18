/** Webhook test payloads for Stripe, Razorpay, Cashfree signature verification tests */
export const stripePaymentSucceeded = {
  id: "evt_test_stripe_001",
  type: "payment_intent.succeeded",
  data: {
    object: {
      id: "pi_test_001",
      amount: 50000,
      amount_received: 50000,
      currency: "inr",
      metadata: { booking_id: "booking-test-001" },
      latest_charge: "ch_test_001",
    },
  },
};

export const razorpayPaymentCaptured = {
  id: "evt_test_razorpay_001",
  event: "payment.captured",
  payload: {
    payment: {
      entity: {
        id: "pay_test_001",
        order_id: "order_test_001",
        amount: 50000,
        currency: "INR",
        notes: { booking_id: "booking-test-001" },
      },
    },
  },
};

export const cashfreePaymentSuccess = {
  type: "PAYMENT_SUCCESS_WEBHOOK",
  data: {
    order: { order_id: "af_test001", order_tags: { booking_id: "booking-test-001" } },
    payment: {
      cf_payment_id: "cf_pay_001",
      payment_amount: 500,
      payment_currency: "INR",
      payment_status: "SUCCESS",
    },
  },
};

export const duplicateEventId = "evt_test_stripe_001";
