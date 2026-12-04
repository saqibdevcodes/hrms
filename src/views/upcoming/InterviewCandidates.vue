<template>
  <UpcomingFeatureLayout
    title="Candidate Pipeline & Schedules"
    description="Interactive applicant tracking system (ATS) to manage applicant pipelines, schedule interview rounds, and assign interviewers."
    :features="[
      {
        title: 'Visual Hiring Pipeline',
        description: 'Kanban board tracking applicants from Screening, Technical Round 1, Manager Round, to Offer Sent.',
      },
      {
        title: 'Interview Calendar Scheduler',
        description: 'Schedule interview slots with automated calendar invites and email reminders to candidates & panelists.',
      },
      {
        title: 'Interviewer Assignments',
        description: 'Assign specific team members as interviewers with instant notification and question sheet links.',
      },
      {
        title: 'Resume & Portfolio Viewer',
        description: 'In-app preview of candidate CVs, portfolios, GitHub links, and initial screening notes.',
      },
    ]"
  />
</template>

<script setup lang="ts">
import UpcomingFeatureLayout from '@/components/upcoming/UpcomingFeatureLayout.vue'
</script>
