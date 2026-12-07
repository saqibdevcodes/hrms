// tests/pdr-role-permissions.test.ts
//
// Frontend unit tests for strict PDR role helpers (D1-D3) and
// getPdrPermissions (D5-D7, merged director statuses).
// Run: node ../api-hrms/node_modules/tsx/dist/cli.mjs tests/pdr-role-permissions.test.ts

import assert from 'node:assert/strict'
import { isPdrHR, isPdrAdmin, isPdrHRorAdmin, resolvePdrResponsibility } from '../src/utils/pdrRole'
import { getPdrPermissions, PdrOverallStatus } from '../src/utils/pdrStatusEngine'

console.log('Frontend PDR role & permission rules')

// D1: Strict HR role check (dept/designation must NOT grant HR powers)
assert.equal(isPdrHR({ role: 'HR' }), true)
assert.equal(isPdrHR({ role: 'EMPLOYEE' }), false)
assert.equal(isPdrHR({ role: 'ADMIN' }), false)
console.log('  ✔ D1: isPdrHR strictly requires role === HR')

// D2 & D3: ADMIN and SUPERADMIN both treated as full PDR Admin
assert.equal(isPdrAdmin({ role: 'ADMIN' }), true)
assert.equal(isPdrAdmin({ role: 'SUPERADMIN' }), true)
assert.equal(isPdrAdmin({ role: 'HR' }), false)
assert.equal(isPdrHRorAdmin({ role: 'HR' }), true)
assert.equal(isPdrHRorAdmin({ role: 'ADMIN' }), true)
assert.equal(isPdrHRorAdmin({ role: 'SUPERADMIN' }), true)
assert.equal(isPdrHRorAdmin({ role: 'EMPLOYEE' }), false)
console.log('  ✔ D2 & D3: ADMIN and SUPERADMIN have full PDR admin access')

// D5 + merged director statuses: BOTH HR_APPROVED_MANAGER and EMPLOYEE_ACKNOWLEDGED
for (const st of [PdrOverallStatus.HR_APPROVED_MANAGER, PdrOverallStatus.EMPLOYEE_ACKNOWLEDGED]) {
  const dirPerm = getPdrPermissions(st, 'EMPLOYEE', 'DIRECTOR', 'emp1', 'dir1', 'lm1', 'dir1')
  assert.equal(dirPerm.canReview, true, `Assigned director must review at ${st}`)
  assert.equal(dirPerm.canEdit, true, `Assigned director must edit at ${st}`)

  const hrPerm = getPdrPermissions(st, 'HR', 'LINE_MANAGER', 'emp1', 'hr1', 'lm1', 'dir1')
  assert.equal(hrPerm.canReview, false, `Regular HR must NOT director-review at ${st}`)

  const adminPerm = getPdrPermissions(st, 'ADMIN', 'EMPLOYEE', 'emp1', 'adm1', 'lm1', 'dir1')
  assert.equal(adminPerm.canReview, true, `ADMIN can override director-review at ${st}`)

  const superPerm = getPdrPermissions(st, 'SUPERADMIN', undefined, 'emp1', 'sup1', 'lm1', 'dir1')
  assert.equal(superPerm.canReview, true, `SUPERADMIN can override director-review at ${st}`)
}
console.log('  ✔ D5 + Merged statuses: Director & Admin/SuperAdmin can review HR_APPROVED_MANAGER & EMPLOYEE_ACKNOWLEDGED; HR blocked')

// D6: HR cannot mark DIRECTOR_REVIEWED as completed
const hrAfterDir = getPdrPermissions(
  PdrOverallStatus.DIRECTOR_REVIEWED,
  'HR',
  undefined,
  'emp1',
  'hr1',
  'lm1',
  'dir1',
)
assert.equal(hrAfterDir.canApprove, false)
console.log('  ✔ D6: HR cannot mark DIRECTOR_REVIEWED as completed')

// D7: Employee can disagree ONLY at EMPLOYEE_ACKNOWLEDGING, NOT at DIRECTOR_REVIEWED
const empAfterMgr = getPdrPermissions(
  PdrOverallStatus.EMPLOYEE_ACKNOWLEDGING,
  'EMPLOYEE',
  'EMPLOYEE',
  'emp1',
  'emp1',
  'lm1',
  'dir1',
)
assert.equal(empAfterMgr.canAcknowledge, true)
assert.equal(empAfterMgr.canDisagree, true)

const empAfterDir = getPdrPermissions(
  PdrOverallStatus.DIRECTOR_REVIEWED,
  'EMPLOYEE',
  'EMPLOYEE',
  'emp1',
  'emp1',
  'lm1',
  'dir1',
)
assert.equal(empAfterDir.canAcknowledge, true)
assert.equal(empAfterDir.canDisagree, false)

const hrOnDisagree = getPdrPermissions(
  PdrOverallStatus.EMPLOYEE_DISAGREED,
  'HR',
  undefined,
  'emp1',
  'hr1',
  'lm1',
  'dir1',
)
assert.equal(hrOnDisagree.canRevert, true)
console.log('  ✔ D7: Employee disagrees only after Manager (not Director); HR/Admin can send disagreed PDR back to Manager')

// Multi-responsibility precedence: employee -> lineManager -> director
assert.equal(
  resolvePdrResponsibility(
    { userId: 'u1', linemanager_id: 'u2', director_id: 'u2' },
    { id: 'u2', userRank: 'DIRECTOR' },
  ),
  'lineManager',
)
assert.equal(
  resolvePdrResponsibility(
    { userId: 'u2', linemanager_id: 'u3', director_id: 'u4' },
    { id: 'u2', userRank: 'DIRECTOR' },
  ),
  'employee',
)
console.log('  ✔ Multi-responsibility precedence verified')

console.log('\nAll frontend PDR role & permission tests passed ✅')
