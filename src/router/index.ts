import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior(to, from, savedPosition) {
    return savedPosition || { left: 0, top: 0 }
  },
  routes: [
    {
      path: '/',
      name: 'Dashboard',
      component: () => import('../views/dashboard/HRMSDashboard.vue'),
      meta: {
        title: 'HRMS Dashboard',
      },
    },
    {
      path: '/calendar',
      name: 'Calendar',
      component: () => import('../views/Others/Calendar.vue'),
      meta: {
        title: 'Calendar',
      },
    },
    {
      path: '/employees',
      name: 'Employees',
      component: () => import('../views/hrms/EmployeeManagement.vue'),
      meta: {
        title: 'Employee Management',
        requiresAuth: true,
      },
    },
    {
      path: '/employees/:id',
      name: 'EmployeeDetail',
      component: () => import('../views/hrms/EmployeeDetail.vue'),
      meta: {
        title: 'Employee Details',
        requiresAuth: true,
      },
    },
    {
      path: '/employees/:id/edit',
      name: 'EditEmployee',
      component: () => import('../views/hrms/EditEmployee.vue'),
      meta: {
        title: 'Edit Employee',
        requiresAuth: true,
      },
    },
    {
      path: '/departments',
      name: 'DepartmentManagement',
      component: () => import('../views/hrms/DepartmentManagement.vue'),
      meta: {
        title: 'Department Management',
        requiresAuth: true,
      },
    },
    {
      path: '/companies',
      name: 'CompanyManagement',
      component: () => import('../views/hrms/CompanyManagement.vue'),
      meta: {
        title: 'Company Management',
        requiresAuth: true,
      },
    },
    {
      path: '/designations',
      name: 'DesignationManagement',
      component: () => import('../views/hrms/DesignationManagement.vue'),
      meta: {
        title: 'Designation Management',
        requiresAuth: true,
      },
    },
    {
      path: '/employment-types',
      name: 'EmploymentTypeManagement',
      component: () => import('../views/hrms/EmploymentTypeManagement.vue'),
      meta: {
        title: 'Employment Type Management',
        requiresAuth: true,
      },
    },
    {
      path: '/contract-types',
      name: 'ContractTypeManagement',
      component: () => import('../views/hrms/ContractTypeManagement.vue'),
      meta: {
        title: 'Contract Type Management',
        requiresAuth: true,
      },
    },
    {
      path: '/shifts',
      name: 'ShiftManagement',
      component: () => import('../views/hrms/ShiftManagement.vue'),
      meta: {
        title: 'Shift Management',
        requiresAuth: true,
      },
    },
    {
      path: '/leave-policies',
      name: 'LeavePolicyManagement',
      component: () => import('../views/hrms/LeavePolicyManagement.vue'),
      meta: {
        title: 'Leave Policy Management',
        requiresAuth: true,
      },
    },
    {
      path: '/attendance',
      name: 'Attendance',
      component: () => import('../views/hrms/Attendance.vue'),
      meta: {
        title: 'Attendance Management',
      },
    },
    {
      path: '/attendance-policy-settings',
      name: 'Attendance Policy & Timings',
      component: () => import('../views/hrms/AttendancePolicySettings.vue'),
      meta: {
        title: 'Attendance Policy & Timings Configuration',
        requiresAuth: true,
        requiresSuperAdmin: true,
      },
    },
    {
      path: '/leave-management',
      name: 'Leave Management',
      component: () => import('../views/hrms/LeaveManagement.vue'),
      meta: {
        title: 'Leave Management',
      },
    },
    {
      path: '/off-days',
      name: 'Off Days',
      component: () => import('../views/hrms/OffDays.vue'),
      meta: {
        title: 'Off Days',
      },
    },
    {
      path: '/events',
      name: 'Event Management',
      component: () => import('../views/hrms/EventManagement.vue'),
      meta: {
        title: 'Event Management',
        requiresAuth: true,
      },
    },
    {
      path: '/event-masters',
      name: 'Event Masters',
      component: () => import('../views/hrms/EventMasterManagement.vue'),
      meta: {
        title: 'Event Masters Configuration',
        requiresAuth: true,
        requiresSuperAdmin: true,
      },
    },
    {
      path: '/zkteco-devices',
      name: 'ZKTeco Devices',
      component: () => import('../views/hrms/ZKTecoDevices.vue'),
      meta: {
        title: 'ZKTeco Device Management',
        requiresAuth: true,
      },
    },
    {
      path: '/attendance-machine-users',
      name: 'Attendance Machine Users',
      component: () => import('../views/hrms/AttendanceMachineUsers.vue'),
      meta: {
        title: 'Attendance Machine Users',
        requiresAuth: true,
      },
    },

    // {
    //   path: '/loan',
    //   name: 'Loan',
    //   component: () => import('../views/hrms/Loan.vue'),
    //   meta: {
    //     title: 'Loan Management',
    //   },
    // },
    {
      path: '/advance-salary',
      name: 'Advance Salary',
      component: () => import('../views/hrms/AdvanceSalary.vue'),
      meta: {
        title: 'Advance Salary Management',
      },
    },
    {
      path: '/payroll',
      name: 'Payroll',
      component: () => import('../views/hrms/Payroll.vue'),
      meta: {
        title: 'Payroll Management',
      },
    },
    {
      path: '/performance',
      name: 'Performance',
      component: () => import('../views/hrms/Performance.vue'),
      meta: {
        title: 'Performance Management',
      },
    },
    {
      path: '/add-employee',
      name: 'AddEmployee',
      component: () => import('../views/hrms/AddEmployee.vue'),
      meta: {
        title: 'Add Employee',
        requiresAuth: true,
      },
    },
    {
      path: '/employee-pdrs',
      name: 'Employee PDRs',
      component: () => import('../views/hrms/EmployeePdrs.vue'),
      meta: {
        title: 'Employee PDRs',
      },
    },
    {
      path: '/pdr/:id/fill',
      name: 'PDR Fill',
      component: () => import('../views/hrms/PdrFill.vue'),
      meta: {
        title: 'Fill PDR',
        requiresAuth: true,
      },
    },
    {
      path: '/pdr/create',
      name: 'Create PDR',
      component: () => import('../views/hrms/PdrCreate.vue'),
      meta: {
        title: 'Create PDR',
        requiresAuth: true,
      },
    },
    {
      path: '/profile',
      name: 'Profile',
      component: () => import('../views/Others/UserProfile.vue'),
      meta: {
        title: 'Profile',
      },
    },
    {
      path: '/form-elements',
      name: 'Form Elements',
      component: () => import('../views/Forms/FormElements.vue'),
      meta: {
        title: 'Form Elements',
      },
    },
    {
      path: '/notifications',
      name: 'Notifications',
      component: () => import('../views/notifications/NotificationsPage.vue'),
      meta: {
        title: 'Notifications',
        requiresAuth: true,
      },
    },
    {
      path: '/basic-tables',
      name: 'Basic Tables',
      component: () => import('../views/Tables/BasicTables.vue'),
      meta: {
        title: 'Basic Tables',
      },
    },
    {
      path: '/line-chart',
      name: 'Line Chart',
      component: () => import('../views/Chart/LineChart/LineChart.vue'),
    },
    {
      path: '/bar-chart',
      name: 'Bar Chart',
      component: () => import('../views/Chart/BarChart/BarChart.vue'),
    },
    {
      path: '/alerts',
      name: 'Alerts',
      component: () => import('../views/UiElements/Alerts.vue'),
      meta: {
        title: 'Alerts',
      },
    },
    {
      path: '/avatars',
      name: 'Avatars',
      component: () => import('../views/UiElements/Avatars.vue'),
      meta: {
        title: 'Avatars',
      },
    },
    {
      path: '/badge',
      name: 'Badge',
      component: () => import('../views/UiElements/Badges.vue'),
      meta: {
        title: 'Badge',
      },
    },

    {
      path: '/buttons',
      name: 'Buttons',
      component: () => import('../views/UiElements/Buttons.vue'),
      meta: {
        title: 'Buttons',
      },
    },

    {
      path: '/images',
      name: 'Images',
      component: () => import('../views/UiElements/Images.vue'),
      meta: {
        title: 'Images',
      },
    },
    {
      path: '/videos',
      name: 'Videos',
      component: () => import('../views/UiElements/Videos.vue'),
      meta: {
        title: 'Videos',
      },
    },
    {
      path: '/blank',
      name: 'Blank',
      component: () => import('../views/Pages/BlankPage.vue'),
      meta: {
        title: 'Blank',
      },
    },

    {
      path: '/error-404',
      name: '404 Error',
      component: () => import('../views/Errors/FourZeroFour.vue'),
      meta: {
        title: '404 Error',
      },
    },

    {
      path: '/login',
      name: 'Login',
      component: () => import('../views/Auth/Login.vue'),
      meta: {
        title: 'Login',
        requiresGuest: true,
      },
    },
    {
      path: '/forgot-password',
      name: 'ForgotPassword',
      component: () => import('../views/Auth/ForgotPassword.vue'),
      meta: {
        title: 'Forgot Password',
        requiresGuest: true,
      },
    },
    {
      path: '/reset-password',
      name: 'ResetPassword',
      component: () => import('../views/Auth/ResetPassword.vue'),
      meta: {
        title: 'Reset Password',
        requiresGuest: true,
      },
    },
    {
      path: '/documents',
      name: 'Documents',
      redirect: '/policies',
    },
    {
      path: '/policies',
      name: 'Policies',
      component: () => import('../views/hrms/Documents.vue'),
      meta: {
        title: 'Policies',
      },
    },

    // Upcoming Features Routes (HR, Admin & SuperAdmin)
    {
      path: '/lms',
      name: 'LMS',
      component: () => import('../views/upcoming/Lms.vue'),
      meta: {
        title: 'LMS (Learning Management System)',
        requiresAuth: true,
      },
    },
    {
      path: '/notes',
      name: 'Notes',
      component: () => import('../views/upcoming/Notes.vue'),
      meta: {
        title: 'Notes & Scratchpad',
        requiresAuth: true,
      },
    },
    {
      path: '/bulk-emailing',
      name: 'Bulk Emailing',
      component: () => import('../views/upcoming/BulkEmailing.vue'),
      meta: {
        title: 'Bulk Emailing & Announcements',
        requiresAuth: true,
      },
    },
    {
      path: '/onboarding-docs',
      name: 'OnboardingDocs',
      component: () => import('../views/upcoming/NewComersDocs.vue'),
      meta: {
        title: 'Onboarding & Department Docs',
        requiresAuth: true,
      },
    },
    {
      path: '/new-comers-docs',
      redirect: '/onboarding-docs',
    },
    {
      path: '/calendar-events',
      name: 'CalendarEvents',
      component: () => import('../views/upcoming/CalendarUpcoming.vue'),
      meta: {
        title: 'Company Calendar & Events',
        requiresAuth: true,
      },
    },
    {
      path: '/to-do',
      name: 'ToDo',
      component: () => import('../views/upcoming/Todo.vue'),
      meta: {
        title: 'To Do & Task Tracker',
        requiresAuth: true,
      },
    },
    {
      path: '/todo',
      redirect: '/to-do',
    },
    {
      path: '/tickets',
      name: 'Tickets',
      component: () => import('../views/upcoming/Tickets.vue'),
      meta: {
        title: 'Helpdesk Support Tickets',
        requiresAuth: true,
      },
    },
    {
      path: '/notice-period-tracker',
      name: 'NoticePeriodTracker',
      component: () => import('../views/upcoming/NoticePeriodTracker.vue'),
      meta: {
        title: 'Notice Period Tracker',
        requiresAuth: true,
      },
    },
    {
      path: '/resignation',
      name: 'Resignation',
      component: () => import('../views/upcoming/Resignation.vue'),
      meta: {
        title: 'Resignation & Separation Portal',
        requiresAuth: true,
      },
    },
    {
      path: '/letter-generator',
      name: 'LetterGenerator',
      component: () => import('../views/upcoming/LetterGenerator.vue'),
      meta: {
        title: 'Employee Letter Generator',
        requiresAuth: true,
      },
    },
    {
      path: '/interview/docs',
      name: 'InterviewDocs',
      component: () => import('../views/upcoming/InterviewDocs.vue'),
      meta: {
        title: 'Interview Docs (Dept Wise)',
        requiresAuth: true,
      },
    },
    {
      path: '/interview/candidates',
      name: 'InterviewCandidates',
      component: () => import('../views/upcoming/InterviewCandidates.vue'),
      meta: {
        title: 'Candidate Pipeline',
        requiresAuth: true,
      },
    },
    {
      path: '/interview/feedback',
      name: 'InterviewFeedback',
      component: () => import('../views/upcoming/InterviewFeedback.vue'),
      meta: {
        title: 'Interview Feedback & Scorecards',
        requiresAuth: true,
      },
    },
    {
      path: '/asset-management',
      name: 'AssetManagement',
      component: () => import('../views/upcoming/AssetManagement.vue'),
      meta: {
        title: 'Asset & Inventory Management',
        requiresAuth: true,
      },
    },
    {
      path: '/expense-claims',
      name: 'ExpenseClaims',
      component: () => import('../views/upcoming/ExpenseClaims.vue'),
      meta: {
        title: 'Reimbursements & Expense Claims',
        requiresAuth: true,
      },
    },
    {
      path: '/okrs-goals',
      name: 'OkrsGoals',
      component: () => import('../views/upcoming/OkrsGoals.vue'),
      meta: {
        title: 'OKRs & Strategic Goals',
        requiresAuth: true,
      },
    },
  ],
})

export default router

router.beforeEach(async (to, from, next) => {
  // Import auth store here to avoid circular dependency
  const { useAuthStore } = await import('@/stores/authStore')
  const authStore = useAuthStore()

  // Set page title
  const title = to.meta.title || 'Dashboard'
  document.title = `${title} | Iris Communications HRMS`

  // Check if route requires authentication
  const requiresAuth = to.matched.some((record) => !record.meta.requiresGuest)
  const requiresGuest = to.matched.some((record) => record.meta.requiresGuest)

  if (requiresAuth && !authStore.isAuthenticated) {
    // Route requires auth but user is not authenticated
    next('/login')
  } else if (requiresGuest && authStore.isAuthenticated) {
    // Route requires guest but user is authenticated
    next('/')
  } else if (to.matched.some((record) => record.meta.requiresSuperAdmin) && !authStore.isSuperAdmin) {
    // Route strictly requires SuperAdmin
    next('/attendance')
  } else {
    // Allow navigation
    next()
  }
})
