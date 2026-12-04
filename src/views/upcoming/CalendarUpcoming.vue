<template>
  <UpcomingFeatureLayout
    title="Company Calendar & Events"
    description="Interactive organizational calendar integrating shift schedules, public holidays, team birthdays, work anniversaries, and leave timelines."
    :features="[
      {
        title: 'Unified Company Schedule',
        description: 'View company holidays, department events, shift rotations, and leave schedules in one place.',
      },
      {
        title: 'Event Management & RSVPs',
        description: 'HR can schedule town halls, team outings, and meetings with instant calendar invites.',
      },
      {
        title: 'iCal & Google Calendar Sync',
        description: 'Sync your work calendar with external apps like Google Calendar and Microsoft Outlook.',
      },
      {
        title: 'Birthdays & Work Anniversaries',
        description: 'Automated celebration reminders for team birthdays and work milestones.',
      },
    ]"
  />
</template>

<script setup lang="ts">
import UpcomingFeatureLayout from '@/components/upcoming/UpcomingFeatureLayout.vue'
</script>
