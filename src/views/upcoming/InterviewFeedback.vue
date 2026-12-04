<template>
  <UpcomingFeatureLayout
    title="Interview Feedback & Scorecards"
    description="Structured post-interview evaluation form for interviewers to submit candidate scores, feedback notes, and final hiring recommendations."
    :features="[
      {
        title: 'Structured Scorecards',
        description: 'Rate candidate skills across technical competency, problem-solving, communication, and leadership.',
      },
      {
        title: 'Hiring Decision Log',
        description: 'Record hiring recommendations (Strong Hire, Hire, Hold, Reject) with detailed interviewer comments.',
      },
      {
        title: 'Consolidated Panel Feedback',
        description: 'HR overview combining feedback scores from all interview rounds for final decision making.',
      },
      {
        title: 'Automated Offer Trigger',
        description: 'Seamlessly convert approved candidates directly into the Employee Onboarding workflow.',
      },
    ]"
  />
</template>

<script setup lang="ts">
import UpcomingFeatureLayout from '@/components/upcoming/UpcomingFeatureLayout.vue'
</script>
