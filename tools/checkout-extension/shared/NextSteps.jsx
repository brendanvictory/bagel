/* New York Bagel Express — "What happens next" block for the Thank you and Order status pages.
   Shared by both extensions. Content only: no network calls, no order data, nothing that can fail.
   Edit the wording here, then `npm run deploy` (see ../README.md). */

export const SCHEDULE = [
  { ordered: 'Tuesday noon – Friday noon', ships: 'Monday' },
  { ordered: 'Friday noon – Monday noon', ships: 'Tuesday' },
  { ordered: 'Monday noon – Tuesday noon', ships: 'Wednesday' },
];

function Row({ icon, title, children }) {
  return (
    <s-grid gridTemplateColumns="auto 1fr" gap="base" alignItems="start">
      <s-icon type={icon} tone="custom" />
      <s-stack gap="small-200">
        <s-heading>{title}</s-heading>
        {children}
      </s-stack>
    </s-grid>
  );
}

export function NextSteps() {
  return (
    // Outlined card with no fill: apps can only use the checkout's own colour shades (cream here), not the white
    // of Shopify's built-in cards, so the block sits on the page colour instead of a mismatched fill.
    <s-box background="transparent" border="base" borderRadius="large" padding="large">
      <s-stack gap="large">
        <s-heading>What happens next</s-heading>
        <Row icon="delivery" title="Baked fresh, shipped Monday–Wednesday">
          <s-paragraph>
            Your bagels are baked and packed at our commissary on Long Island, NY. We only ship Monday through
            Wednesday, so your box never sits in a warehouse over the weekend.
          </s-paragraph>
        </Row>

        <Row icon="calendar" title="When your order ships">
          {/* each ship day on its own outlined tile */}
          <s-stack gap="small-300">
            {SCHEDULE.map((r) => (
              <s-box key={r.ships} background="transparent" border="base" borderRadius="base" padding="base">
                <s-stack gap="none">
                  <s-text type="strong">Ships {r.ships}</s-text>
                  <s-text color="subdued">If ordered {r.ordered}</s-text>
                </s-stack>
              </s-box>
            ))}
          </s-stack>
          <s-text color="subdued">All times Eastern.</s-text>
        </Row>

        <Row icon="email" title="Tracking">
          <s-paragraph>
            We create your shipping label the day before your box ships and email you the UPS tracking number. Tracking
            may show “Label created” until UPS picks up your box.
          </s-paragraph>
        </Row>

        <Row icon="clock" title="Keeping them fresh">
          <s-paragraph>
            Enjoy within 2–3 days. Slice the rest in half and freeze them in a sealed bag, then toast straight from the
            freezer.
          </s-paragraph>
        </Row>

        <s-divider />
        <s-paragraph color="subdued">
          Questions about your order? Email <s-link href="mailto:help@nybagelexpress.com">help@nybagelexpress.com</s-link>.
        </s-paragraph>
      </s-stack>
    </s-box>
  );
}
