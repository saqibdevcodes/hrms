<template>
  <UpcomingFeatureLayout
    title="Interview Docs & Question Bank (Department Wise)"
    description="Centralized repository of departmental interview questions, technical evaluation rubrics, candidate scorecards, and assessment guidelines filtered by department."
    :department-context="true"
    :features="[
      {
        title: 'Department Question Banks',
        description: 'Structured interview questions categorized by department (Engineering, Sales, Marketing, HR, Finance) and seniority levels.',
      },
      {
        title: 'Evaluation Rubrics & Scoring Criteria',
        description: 'Standardized assessment rubrics to evaluate technical competency, soft skills, and culture fit.',
      },
      {
        title: 'Department Guidelines & SOPs',
        description: 'Interviewer guidelines and role expectations tailored to the candidate\'s target department.',
      },
      {
        title: 'HR Question Customizer',
        description: 'HR and Technical Leads can create, edit, and publish new interview questionnaires per department.',
      },
    ]"
  />
</template>

<script setup lang="ts">
import UpcomingFeatureLayout from '@/components/upcoming/UpcomingFeatureLayout.vue'
</script>
