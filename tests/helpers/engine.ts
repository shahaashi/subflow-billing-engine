import { beforeEach } from "vitest";
import { createBillingEngine } from "../../src/index.js";
import { resetIdsForTests } from "../../src/shared/ids.js";

export function freshEngine() {
  return createBillingEngine();
}

beforeEach(() => {
  resetIdsForTests();
});
