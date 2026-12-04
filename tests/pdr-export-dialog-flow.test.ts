// tests/pdr-export-dialog-flow.test.ts
//
// Regression test for the PDR Export dialog preview loop.
//
// The dialog (src/components/pdr/PdrExportDialog.vue) must call
// POST /pdr/export/preview once when it opens and once whenever the export
// criteria change — never in a loop. The reported bug: every preview response
// reassigned `selectedUserIds` with `.filter()`'s NEW empty-array reference,
// which fired the `watch(selectedUserIds)` (Vue compares refs with Object.is)
// and scheduled another preview → infinite request loop.
//
// This test reproduces the exact reactive mechanism with Vue's real
// reactivity and proves:
//   1. the OLD pattern loops (requests keep firing with nothing changing)
//   2. the NEW pattern (no-op guard + payload-signature guard) settles
//   3. filter changes still trigger exactly one refresh each
//   4. normalizing a stale employee selection fires exactly one follow-up
//      preview and then stabilizes
//   5. identical criteria never issue a second request
//
// Run (api-hrms deps provide tsx; vue resolves from hrms/node_modules):
//   ../api-hrms/node_modules/.bin/tsx tests/pdr-export-dialog-flow.test.ts

import assert from "node:assert/strict";
import { ref, watch, nextTick } from "vue";

interface PreviewResponse {
  pdrCount: number;
  employeeCount: number;
  completedCount: number;
  availableUserIds: string[];
}

const DEBOUNCE_MS = 350;
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function settle(ms = DEBOUNCE_MS + 150) {
  await nextTick();
  await wait(ms);
}

type Harness = ReturnType<typeof createPreviewHarness>;

/**
 * A shared implementation switch so both the OLD (buggy) and NEW (fixed)
 * preview flows run through the same reactive wiring.
 */
function createPreviewHarness(implementation: "old" | "new") {
  const selectedUserIds = ref<(string | number)[]>([]);
  const selectedDepartments = ref<string[]>([]);
  const availableUserIds = ref<string[]>([]);
  const preview = ref<PreviewResponse | null>(null);
  const previewLoading = ref(false);

  const calls: string[] = [];

  // The fake API can be rewired per scenario.
  let apiImpl: (payload: { departments: string[]; userIds: string[] }) => PreviewResponse = () => ({
    pdrCount: 59,
    employeeCount: 58,
    completedCount: 0,
    availableUserIds: ["u1", "u2", "u3"],
  });

  let previewTimer: ReturnType<typeof setTimeout> | undefined;
  let previewRequestSeq = 0;
  let lastRequestedPayload: string | null = null;

  function buildFilters() {
    return {
      departments: [...selectedDepartments.value],
      userIds: selectedUserIds.value.map(String),
    };
  }

  function payloadSignature(): string {
    return JSON.stringify(buildFilters());
  }

  function schedulePreview() {
    if (previewTimer) clearTimeout(previewTimer);
    previewTimer = setTimeout(() => {
      void runPreview();
    }, DEBOUNCE_MS);
  }

  async function runPreview(force = false) {
    // NEW: root loop guard — skip when the export criteria are unchanged.
    const signature = payloadSignature();
    if (implementation === "new") {
      if (!force && signature === lastRequestedPayload) return;
      lastRequestedPayload = signature;
    }

    const seq = ++previewRequestSeq;
    previewLoading.value = true;
    try {
      const payload = buildFilters();
      calls.push(payloadSignature());
      const response = await Promise.resolve().then(() => apiImpl(payload));
      if (seq !== previewRequestSeq) return; // stale response

      preview.value = response;
      availableUserIds.value = response.availableUserIds || [];

      // Normalize the employee selection against the matched employees.
      if (availableUserIds.value.length) {
        const available = new Set(availableUserIds.value);
        // OLD: always assigns (new array reference each time → watcher loop)
        // NEW: assigns only when something was actually removed
        const kept = selectedUserIds.value.filter((id) => available.has(String(id)));
        if (implementation === "old" || kept.length !== selectedUserIds.value.length) {
          selectedUserIds.value = kept;
        }
      }
    } finally {
      if (seq === previewRequestSeq) previewLoading.value = false;
    }
  }

  // Same watcher wiring as the dialog (fires on any reassignment).
  watch([selectedUserIds, selectedDepartments], () => schedulePreview());

  function resetState() {
    selectedUserIds.value = [];
    selectedDepartments.value = [];
    preview.value = null;
    availableUserIds.value = [];
    lastRequestedPayload = null;
  }

  function dispose() {
    if (previewTimer) clearTimeout(previewTimer);
  }

  return {
    selectedUserIds,
    selectedDepartments,
    preview,
    previewLoading,
    calls,
    runPreview,
    resetState,
    dispose,
    setApi: (impl: typeof apiImpl) => {
      apiImpl = impl;
    },
  };
}

async function main() {
  let failures = 0;
  const test = async (name: string, fn: () => Promise<void>) => {
    try {
      await fn();
      console.log(`  ✔ ${name}`);
    } catch (error: any) {
      failures += 1;
      console.error(`  ✘ ${name}\n      ${error.message}`);
    }
  };

  console.log("PDR Export dialog preview flow");

  await test("OLD pattern reproduces the reported loop (control scenario)", async () => {
    const h = createPreviewHarness("old");
    h.resetState();
    await h.runPreview(true); // dialog open → initial preview
    await settle(150);
    const afterInitial = h.calls.length;
    assert.equal(afterInitial, 1, "expected exactly one initial request");
    // With nothing changing, the old reassignment loops the requests.
    await wait(DEBOUNCE_MS * 3 + 300);
    assert.ok(
      h.calls.length > afterInitial + 2,
      `old pattern should keep requesting (got ${h.calls.length - afterInitial} extra calls)`,
    );
    h.dispose();
  });

  await test("NEW pattern: open → exactly one preview, then silence", async () => {
    const h = createPreviewHarness("new");
    h.resetState();
    await h.runPreview(true);
    await settle(150);
    assert.equal(h.calls.length, 1, "initial preview should fire exactly once");
    await wait(DEBOUNCE_MS * 3 + 300); // give any loop plenty of time to appear
    assert.equal(h.calls.length, 1, "no further requests while nothing changes");
    h.dispose();
  });

  await test("NEW pattern: a real filter change triggers exactly one refresh", async () => {
    const h = createPreviewHarness("new");
    h.resetState();
    await h.runPreview(true);
    await settle(150);

    h.selectedUserIds.value = ["u1"];
    await settle();
    assert.equal(h.calls.length, 2, "employee selection should refresh the preview once");
    assert.deepEqual(JSON.parse(h.calls[1]).userIds, ["u1"]);

    h.selectedDepartments.value = ["Technology"];
    await settle();
    assert.equal(h.calls.length, 3, "department selection should refresh the preview once");
    assert.deepEqual(JSON.parse(h.calls[2]).departments, ["Technology"]);

    await wait(DEBOUNCE_MS * 2 + 200);
    assert.equal(h.calls.length, 3, "no trailing duplicate requests");
    h.dispose();
  });

  await test("NEW pattern: response dropping a selected employee settles after one follow-up", async () => {
    const h = createPreviewHarness("new");
    h.resetState();
    await h.runPreview(true);
    await settle(150);

    h.selectedUserIds.value = ["u1", "u2"];
    await settle();
    assert.equal(h.calls.length, 2);

    // Next response no longer matches u1 → normalization removes it →
    // watcher fires → one follow-up preview → response keeps the rest → stable.
    h.setApi(() => ({
      pdrCount: 40,
      employeeCount: 57,
      completedCount: 0,
      availableUserIds: ["u2", "u3"],
    }));
    h.selectedDepartments.value = ["Customer Service"];
    await settle();
    await settle(); // allow the follow-up (normalization → watcher → debounce) round
    assert.ok(h.calls.length === 3 || h.calls.length === 4, `expected 3-4 calls, got ${h.calls.length}`);
    const stable = h.calls.length;
    await wait(DEBOUNCE_MS * 3 + 300);
    assert.equal(h.calls.length, stable, "must settle after normalization, not loop");
    assert.ok(
      !h.selectedUserIds.value.includes("u1"),
      "stale employee selection should have been dropped",
    );
    h.dispose();
  });

  await test("NEW pattern: identical criteria re-fired through the watcher issue no request", async () => {
    const h = createPreviewHarness("new");
    h.resetState();
    await h.runPreview(true);
    await settle(150);
    assert.equal(h.calls.length, 1);

    // Simulate a spurious watcher firing: new array reference, same content.
    h.selectedUserIds.value = [...h.selectedUserIds.value];
    h.selectedDepartments.value = [...h.selectedDepartments.value];
    await settle();
    await wait(DEBOUNCE_MS * 2 + 200);
    assert.equal(h.calls.length, 1, "unchanged payload must not re-request");
    h.dispose();
  });

  console.log(failures === 0 ? "\nDialog preview flow tests passed ✅" : `\n${failures} test(s) failed ❌`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
