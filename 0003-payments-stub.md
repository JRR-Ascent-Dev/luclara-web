# ADR-0003: Stand-in Payments Provider (Paddle Stub)

- **Status:** Accepted
- **Date:** 2026-11-27
- **Deciders:** Jim

## Context

Paddle (merchant of record: payments and sales tax) is essential for full rollout, but account approval is still pending. Development, testing and checking of everything else (subscriptions, read grants, the read ledger, expiry, the kitchen-table flow) must not wait on Paddle.

## Decision

### 1. One payments interface, two implementations

All application code goes through one internal payments interface:

- `startCheckout(user, plan)`
- `getSubscriptionStatus(user)`
- `handleWebhookEvent(event)`
- `openCustomerPortal(user)` (manage or cancel)

Implementations:

- **`StubPaymentsProvider`:** used now
- **`PaddlePaymentsProvider`:** added when Paddle approves the account

The `PAYMENTS_MODE` setting (`stub` | `paddle_sandbox` | `paddle_live`) chooses which one runs. No other code changes when switching.

### 2. Fake checkout page

In stub mode, "Subscribe" opens a plain internal test page with three buttons:

- **Pay (success)**
- **Cancel**
- **Card declined**

Each button produces the same result a real Paddle checkout would.

### 3. Paddle-shaped events, same handler

The stub sends events that match **Paddle Billing's publicly documented event formats** (for example `subscription.created`, `transaction.completed`, `subscription.canceled`, `transaction.payment_failed`) to the **same webhook handler** that real Paddle events will reach. The subscription and entitlement logic is therefore fully exercised now and does not change at switchover. (Exact event names and fields are checked against Paddle's docs when the handler is built.)

### 4. Test panel (stub mode only)

An admin-only panel to simulate events that are hard to reach by clicking:

- Renew subscription now
- Fail next renewal
- Cancel subscription
- Refund last payment
- Advance a grant's clock (to test the 6-month expiry without waiting)

Tax is shown as a fixed placeholder amount in stub mode.

### 5. Production safety lock

On startup, if the app is running in production and `PAYMENTS_MODE=stub`, it **refuses to start** and logs an error. The test panel and fake checkout routes don't exist outside stub mode.

### 6. Rule for billing data

As in the admin editor ADR, subscription status is written only by the webhook handler. In stub mode that means stub events; in live mode, Paddle events.

## Switchover plan

1. Paddle approves the account → build `PaddlePaymentsProvider`
2. Run the full test checklist in `paddle_sandbox` (if a sandbox is available before live approval, do this earlier)
3. Switch production to `paddle_live`

## Consequences

- **Positive:** Development goes ahead now. All billing logic is tested before Paddle is involved. Switchover is a setting plus one provider class.
- **Negative:** The stub only behaves as well as its match to Paddle's real events, so the sandbox test pass before going live is required, not optional.
- **Risk:** Stub accidentally live in production → mitigated by the startup safety lock.
