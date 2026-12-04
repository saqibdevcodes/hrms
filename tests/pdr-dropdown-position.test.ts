// tests/pdr-dropdown-position.test.ts
//
// Placement tests for the dropdown panels used by the Export PDR modal
// filters (Department / PDR Cycle / Employees / Status).
//
// The panels are rendered in a portal layer with fixed coordinates
// (PdrMultiSelect.vue → utils/dropdownPosition.ts) so the modal's
// scrollable body can never clip them. These tests pin the placement
// rules for every position the user can open a dropdown from:
//   - near the top of the modal      → opens downward
//   - in the middle                  → opens downward
//   - near the bottom                → flips upward
//   - flush with the viewport bottom → flips upward, capped height
//   - short viewport / mobile        → flips upward, capped height
//   - cramped on both sides          → opens downward, never below the
//                                      minimum usable height
//
// Run: npx tsx tests/pdr-dropdown-position.test.ts

import assert from "node:assert/strict";
import {
  DROPDOWN_GAP,
  DROPDOWN_MAX_HEIGHT,
  DROPDOWN_MIN_HEIGHT,
  VIEWPORT_PADDING,
  computeDropdownPlacement,
} from "../src/utils/dropdownPosition";

const VIEWPORT = 800; // desktop modal height in px

async function main() {
  let failures = 0;
  const test = (name: string, fn: () => void) =>
    Promise.resolve()
      .then(fn)
      .then(() => console.log(`  ✔ ${name}`))
      .catch((error: Error) => {
        failures += 1;
        console.error(`  ✘ ${name}\n      ${error.message}`);
      });

  console.log("Dropdown placement (Export PDR modal filters)");

  await test("control near the top of the modal opens downward", () => {
    const place = computeDropdownPlacement({ top: 120, bottom: 152 }, 300, VIEWPORT);
    assert.equal(place.opensUpward, false);
    assert.equal(place.top, 152 + DROPDOWN_GAP);
    assert.equal(place.maxHeight, DROPDOWN_MAX_HEIGHT);
    assert.ok(place.top + 300 <= VIEWPORT - VIEWPORT_PADDING, "full panel fits in the viewport");
  });

  await test("control in the middle opens downward", () => {
    const place = computeDropdownPlacement({ top: 400, bottom: 432 }, 300, VIEWPORT);
    assert.equal(place.opensUpward, false);
    assert.equal(place.top, 432 + DROPDOWN_GAP);
  });

  await test("control near the bottom flips upward above the trigger", () => {
    const place = computeDropdownPlacement({ top: 640, bottom: 672 }, 300, VIEWPORT);
    assert.equal(place.opensUpward, true);
    assert.equal(place.top, 640 - DROPDOWN_GAP - 300);
    assert.ok(place.top >= VIEWPORT_PADDING);
    assert.ok(place.top + 300 <= 640, "panel sits fully above the trigger");
  });

  await test("control flush with the viewport bottom flips upward", () => {
    const place = computeDropdownPlacement({ top: 758, bottom: 790 }, 300, VIEWPORT);
    assert.equal(place.opensUpward, true);
    assert.equal(place.top, 758 - DROPDOWN_GAP - 300);
    assert.equal(place.maxHeight, DROPDOWN_MAX_HEIGHT);
  });

  await test("short viewport: panel height is capped to the space above", () => {
    const place = computeDropdownPlacement({ top: 268, bottom: 300 }, 300, 500);
    assert.equal(place.opensUpward, true);
    assert.equal(place.maxHeight, 260); // 268 - 8 padding
    assert.equal(place.top, VIEWPORT_PADDING); // clamped, never off-screen
  });

  await test("mobile-sized viewport: bottom filter flips upward and stays visible", () => {
    const place = computeDropdownPlacement({ top: 600, bottom: 640 }, 300, 667);
    assert.equal(place.opensUpward, true);
    assert.equal(place.top, 600 - DROPDOWN_GAP - 300);
    assert.ok(place.top >= 0 && place.top + 300 <= 600);
  });

  await test("small panel still flips when the space below is too tight", () => {
    const place = computeDropdownPlacement({ top: 668, bottom: 700 }, 120, VIEWPORT);
    assert.equal(place.opensUpward, true);
    assert.equal(place.top, 668 - DROPDOWN_GAP - 120);
  });

  await test("cramped on both sides: flips to the roomier side, minimum height floor", () => {
    const place = computeDropdownPlacement({ top: 100, bottom: 140 }, 300, 200);
    // space above (92px) beats space below (52px) → flip upward
    assert.equal(place.opensUpward, true);
    assert.equal(place.top, VIEWPORT_PADDING);
    assert.equal(place.maxHeight, DROPDOWN_MIN_HEIGHT); // never shrinks to nothing
  });

  await test("unmeasured panel (height 0) uses the default desired height", () => {
    const place = computeDropdownPlacement({ top: 640, bottom: 672 }, 0, VIEWPORT);
    assert.equal(place.opensUpward, true); // 320 does not fit below → flip
    assert.equal(place.top, 640 - DROPDOWN_GAP - 320);
  });

  await test("placement never returns a negative top for any sane input", () => {
    for (const bottom of [100, 300, 500, 700, 790]) {
      for (const panel of [120, 300, 320]) {
        const place = computeDropdownPlacement(
          { top: Math.max(0, bottom - 32), bottom },
          panel,
          VIEWPORT,
        );
        assert.ok(place.top >= 0, `top ${place.top} for bottom=${bottom} panel=${panel}`);
      }
    }
  });

  console.log(failures === 0 ? "\nDropdown placement tests passed ✅" : `\n${failures} test(s) failed ❌`);
  if (failures > 0) process.exitCode = 1;
}

main();
