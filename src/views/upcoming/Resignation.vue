<template>
  <UpcomingFeatureLayout
    title="Resignation & Separation Portal"
    description="Standardized digital portal for submitting formal resignations, line manager review, HR workflow approval, and final settlement generation."
    :features="[
      {
        title: 'Formal Resignation Submission',
        description: 'Employees submit resignation letters with requested last working day and reason.',
      },
      {
        title: 'Multi-Level Approval Flow',
        description: 'Automated notification workflow to Line Manager, HR Director, and SuperAdmin.',
      },
      {
        title: 'Notice Waiver Requests',
        description: 'Request early release or notice period buyout with automated calculation.',
      },
      {
        title: 'Final Settlement & Experience Letter',
        description: 'Generate end-of-service gratuity/settlement reports and automated service letters.',
      },
    ]"
  />
</template>

<script setup lang="ts">
import UpcomingFeatureLayout from '@/components/upcoming/UpcomingFeatureLayout.vue'
</script>
