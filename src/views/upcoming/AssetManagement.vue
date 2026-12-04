<template>
  <UpcomingFeatureLayout
    title="Asset & Inventory Management"
    description="Track company laptops, mobile devices, SIM cards, hardware accessories, and software licenses assigned to employees."
    :features="[
      {
        title: 'Hardware & Asset Register',
        description: 'Complete inventory register with serial numbers, asset tags, purchase date, and warranty status.',
      },
      {
        title: 'Employee Asset Allocation',
        description: 'Assign equipment to employees with digital sign-off acknowledgements upon handover.',
      },
      {
        title: 'Offboarding Clearance Sync',
        description: 'Automatically check asset return status during employee notice period and exit clearance.',
      },
      {
        title: 'Maintenance & Repairs',
        description: 'Log hardware repair history, replacement requests, and vendor service warranties.',
      },
    ]"
  />
</template>

<script setup lang="ts">
import UpcomingFeatureLayout from '@/components/upcoming/UpcomingFeatureLayout.vue'
</script>
