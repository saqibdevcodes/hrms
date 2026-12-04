<template>
  <UpcomingFeatureLayout
    title="Notice Period Tracker"
    description="HR and admin dashboard to monitor resigning employees, track notice period countdowns, handover progress, and clearance status."
    :features="[
      {
        title: 'Notice Countdown Dashboard',
        description: 'Real-time countdown timer tracking last working day and notice days remaining.',
      },
      {
        title: 'Department Clearance Workflow',
        description: 'Track clearance sign-offs from IT (asset return), Finance (loans/payroll), and Line Manager.',
      },
      {
        title: 'Handover Task Verification',
        description: 'Checklists for knowledge transfer and handing over active projects to replacement staff.',
      },
      {
        title: 'Exit Interview Scheduling',
        description: 'Schedule and record standardized HR exit interviews before final settlement.',
      },
    ]"
  />
</template>

<script setup lang="ts">
import UpcomingFeatureLayout from '@/components/upcoming/UpcomingFeatureLayout.vue'
</script>
