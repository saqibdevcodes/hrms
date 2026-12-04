<template>
  <UpcomingFeatureLayout
    title="To Do & Task Tracker"
    description="Personal and team task management suite with priority tags, deadlines, progress tracking, and subtask breakdowns."
    :features="[
      {
        title: 'Personal & Assigned Tasks',
        description: 'Organize daily work items, set reminders, and track personal action items.',
      },
      {
        title: 'Priority & Status Workflow',
        description: 'Tag tasks by priority (Urgent, High, Normal) and status (To Do, In Progress, Complete).',
      },
      {
        title: 'Manager Delegation',
        description: 'Line managers and HR can assign tasks directly to team members with due dates.',
      },
      {
        title: 'Performance & PDR Sync',
        description: 'Link completed tasks directly to quarterly PDR goals and performance evaluations.',
      },
    ]"
  />
</template>

<script setup lang="ts">
import UpcomingFeatureLayout from '@/components/upcoming/UpcomingFeatureLayout.vue'
</script>
