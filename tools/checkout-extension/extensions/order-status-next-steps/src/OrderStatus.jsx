import '@shopify/ui-extensions/preact';
import { render } from 'preact';
import { NextSteps } from '../../../shared/NextSteps.jsx';

// Order status page in customer accounts (where customers check on their order later)
export default function extension() {
  render(<NextSteps />, document.body);
}
