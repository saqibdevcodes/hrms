<template>
  <UpcomingFeatureLayout
    title="Reimbursements & Expense Claims"
    description="Streamlined portal for employee expense reimbursement requests, travel allowances, receipt uploads, and finance approvals."
    :features="[
      {
        title: 'Expense Claim Submission',
        description: 'Employees submit travel, client entertainment, medical, or fuel expenses with photo receipt uploads.',
      },
      {
        title: 'Multi-Level Approval Workflow',
        description: 'Automated routing for Line Manager review and Finance team final audit/payout.',
      },
      {
        title: 'Policy Compliance Checks',
        description: 'Auto-flag claims exceeding per-diem category limits or missing valid receipts.',
      },
      {
        title: 'Payroll Integration',
        description: 'Approved reimbursements automatically sync into monthly payroll disbursement records.',
      },
    ]"
  />
</template>

<script setup lang="ts">
import UpcomingFeatureLayout from '@/components/upcoming/UpcomingFeatureLayout.vue'
</script>
