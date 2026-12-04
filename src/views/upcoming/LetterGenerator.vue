<template>
  <UpcomingFeatureLayout
    title="Employee Letter Generator"
    description="Automated document engine for generating official offer letters, experience certificates, salary proof letters, warning notices, and relieving letters with custom PDF templates."
    :features="[
      {
        title: 'Offer & Appointment Letters',
        description: 'Generate customizable candidate offer letters and formal appointment contracts with dynamic field tags.',
      },
      {
        title: 'Experience & Relieving Letters',
        description: 'Instantly issue verified experience certificates and relieving letters upon employee offboarding clearance.',
      },
      {
        title: 'Salary & Bank Proof Letters',
        description: 'One-click salary certificate generation for bank loans, visa applications, and official verifications.',
      },
      {
        title: 'Warning & Performance Notices',
        description: 'Standardized HR warning letter templates and performance improvement plan (PIP) notices.',
      },
    ]"
  />
</template>

<script setup lang="ts">
import UpcomingFeatureLayout from '@/components/upcoming/UpcomingFeatureLayout.vue'
</script>
