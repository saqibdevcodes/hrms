// utils/dropdownPosition.ts
//
// Viewport-aware placement for dropdown panels rendered in a portal layer
// (e.g. the PDR multi-selects inside the Export PDR modal).
//
// The panel is positioned with `position: fixed` relative to the viewport,
// so it is never clipped by the modal's scrollable (`overflow-y-auto`)
// content. This helper decides whether it fits BELOW the trigger or must
// FLIP above it, and caps the panel height to the space available so the
// option list always scrolls internally instead of overflowing the screen.

export interface DropdownTriggerRect {
  /** Distance from the viewport top to the top edge of the trigger control. */
  top: number;
  /** Distance from the viewport top to the bottom edge of the trigger control. */
  bottom: number;
}

export interface DropdownPlacement {
  /** `top` CSS value (px) for the fixed-position panel. */
  top: number;
  /** Cap for the panel height (px); the option list scrolls inside it. */
  maxHeight: number;
  /** True when the panel was flipped above the trigger. */
  opensUpward: boolean;
}

/** Gap between the trigger and the panel. */
export const DROPDOWN_GAP = 6;
/** Breathing room kept from the viewport edges. */
export const VIEWPORT_PADDING = 8;
/** Comfortable default cap for a dropdown panel. */
export const DROPDOWN_MAX_HEIGHT = 320;
/** Never shrink a panel below this — a small scrollable list beats none. */
export const DROPDOWN_MIN_HEIGHT = 140;

export function computeDropdownPlacement(
  trigger: DropdownTriggerRect,
  panelHeight: number,
  viewportHeight: number,
): DropdownPlacement {
  const desired = panelHeight > 0 ? panelHeight : DROPDOWN_MAX_HEIGHT;
  const spaceBelow = viewportHeight - VIEWPORT_PADDING - trigger.bottom;
  const spaceAbove = trigger.top - VIEWPORT_PADDING;

  // Downward is preferred: either the whole panel fits, or below is the
  // roomier side (then we shrink the panel to the space that exists).
  if (desired <= spaceBelow || spaceBelow >= spaceAbove) {
    return {
      top: trigger.bottom + DROPDOWN_GAP,
      maxHeight: Math.max(DROPDOWN_MIN_HEIGHT, Math.min(DROPDOWN_MAX_HEIGHT, spaceBelow)),
      opensUpward: false,
    };
  }

  // Not enough room below — open upward, capped by the space above.
  const height = Math.min(desired, spaceAbove);
  return {
    top: Math.max(VIEWPORT_PADDING, trigger.top - DROPDOWN_GAP - height),
    maxHeight: Math.max(DROPDOWN_MIN_HEIGHT, Math.min(DROPDOWN_MAX_HEIGHT, spaceAbove)),
    opensUpward: true,
  };
}
