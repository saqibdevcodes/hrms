<template>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.8"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <!-- Calendar base -->
    <rect x="3" y="4" width="18" height="17" rx="2.5" />
    <!-- Header bar (filled look) -->
    <path d="M3 9h18" />
    <!-- Date pegs -->
    <line x1="8" y1="2" x2="8" y2="6" />
    <line x1="16" y1="2" x2="16" y2="6" />
    <!-- Star / spark inside calendar -->
    <path d="M12 12.5l.8 1.6 1.8.26-1.3 1.27.31 1.79L12 16.6l-1.61.82.31-1.79-1.3-1.27 1.8-.26z" fill="currentColor" stroke="none" />
  </svg>
</template>
