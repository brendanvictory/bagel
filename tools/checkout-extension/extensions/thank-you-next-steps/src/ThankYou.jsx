import '@shopify/ui-extensions/preact';
import { render } from 'preact';
import { NextSteps } from '../../../shared/NextSteps.jsx';

// Thank you page (right after payment)
export default function extension() {
  render(<NextSteps />, document.body);
}
