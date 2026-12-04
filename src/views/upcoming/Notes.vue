<template>
  <UpcomingFeatureLayout
    title="Notes & Work Scratchpad"
    description="Personal workspace scratchpads, quick meeting notes, task memos, and team knowledge sharing."
    :features="[
      {
        title: 'Quick Scratchpad & Markdown',
        description: 'Rich text & Markdown support for instant note-taking during meetings.',
      },
      {
        title: 'Categorized Notebooks',
        description: 'Organize notes by projects, meetings, personal reminders, or HR documentation.',
      },
      {
        title: 'Team Shared Notes',
        description: 'Collaborate with team members on shared department agendas and action plans.',
      },
      {
        title: 'Export & Integration',
        description: 'Export notes to PDF/Markdown or convert note action items directly to tasks.',
      },
    ]"
  />
</template>

<script setup lang="ts">
import UpcomingFeatureLayout from '@/components/upcoming/UpcomingFeatureLayout.vue'
</script>
