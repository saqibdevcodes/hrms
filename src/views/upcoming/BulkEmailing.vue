<template>
  <UpcomingFeatureLayout
    title="Bulk Emailing & Announcements"
    description="Streamlined broadcast engine for sending official announcements, company newsletters, and targeted department emails."
    :features="[
      {
        title: 'Targeted Recipient Segmenting',
        description: 'Send broadcasts by department, designation, office location, or employment type.',
      },
      {
        title: 'HTML Email Template Builder',
        description: 'Pre-built HR templates for policy updates, holiday greetings, and company news.',
      },
      {
        title: 'Scheduled Broadcast Engine',
        description: 'Draft emails and schedule automated sends at specific dates and times.',
      },
      {
        title: 'Delivery & Read Tracking',
        description: 'Real-time analytics on open rates, delivered emails, and click-through metrics.',
      },
    ]"
  />
</template>

<script setup lang="ts">
import UpcomingFeatureLayout from '@/components/upcoming/UpcomingFeatureLayout.vue'
</script>
