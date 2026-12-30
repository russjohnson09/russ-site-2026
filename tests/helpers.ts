import { run } from "axe-core";
import { expect } from "vitest";

/**
 * Runs axe against a rendered tree. color-contrast is disabled: jsdom
 * does not do real layout/CSS computation, so the rule cannot resolve
 * actual colors and produces false results.
 */
export async function expectNoA11yViolations(root: Element | DocumentFragment) {
  const results = await run(root as Element, {
    rules: { "color-contrast": { enabled: false } },
  });
  expect(
    results.violations.map((v) => `${v.id}: ${v.nodes.length} node(s)`),
  ).toEqual([]);
}
