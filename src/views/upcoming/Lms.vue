<template>
  <UpcomingFeatureLayout
    title="LMS (Learning Management System)"
    description="Interactive employee training hub, certification tracking, mandatory compliance modules, and video skill courses."
    :features="[
      {
        title: 'Course Catalog & Skill Tracks',
        description: 'Browse department-tailored learning paths, technical tutorials, and leadership courses.',
      },
      {
        title: 'Certifications & Assessment',
        description: 'Automated quizzes, completion certificates, and skill validation badges.',
      },
      {
        title: 'Mandatory Compliance Training',
        description: 'Assign compliance modules with auto-reminders and completion tracking.',
      },
      {
        title: 'Progress Analytics',
        description: 'HR & Manager dashboards to monitor team course progress and completion rates.',
      },
    ]"
  />
</template>

<script setup lang="ts">
import UpcomingFeatureLayout from '@/components/upcoming/UpcomingFeatureLayout.vue'
</script>
