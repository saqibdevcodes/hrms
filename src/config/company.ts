export const COMPANY_CONFIG = {
  // Company Information
  name: 'Iris Communications',
  shortName: 'Iris Comm',
  domain: 'iriscommunications.com',
  website: 'https://www.iriscommunications.com',

  // HRMS Specific
  hrmsTitle: 'Iris Communications HRMS',
  hrmsDescription: 'Human Resource Management System for Iris Communications',

  // Email Configuration
  adminEmail: 'admin@iriscommunications.com',
  userEmail: 'user@iriscommunications.com',
  supportEmail: 'support@iriscommunications.com',

  // Employee ID Prefixes
  adminPrefix: 'IC-ADM',
  employeePrefix: 'IC-EMP',

  // Theme Colors (matching the login design)
  theme: {
    primary: '#3B82F6', // Blue
    secondary: '#8B5CF6', // Purple
    accent: '#06B6D4', // Cyan
    success: '#10B981', // Green
    warning: '#F59E0B', // Amber
    error: '#EF4444', // Red
  },

  // Logo Paths
  logos: {
    main: '/images/logo/iris-brand.png',
    dark: '/images/logo/iris-brand.png',
    icon: '/images/logo/iris-brand.png',
    auth: '/images/logo/iris-brand.png',
  },

  // Contact Information
  contact: {
    phone: '+1 (555) 123-4567',
    address: '123 Communications Blvd, Business District',
    city: 'Tech City',
    country: 'United States',
  },

  // Demo Credentials
  demo: {
    admin: {
      email: 'admin@iriscommunications.com',
      password: 'admin123',
      name: 'Sarah Johnson',
      employeeId: 'IC-ADM001',
      department: 'Human Resources',
      position: 'HR Director',
    },
    user: {
      email: 'user@iriscommunications.com',
      password: 'user123',
      name: 'Michael Chen',
      employeeId: 'IC-EMP002',
      department: 'Communications',
      position: 'Communications Specialist',
    },
  },

  // API Configuration
  api: {
    timeout: 10000,
    retryAttempts: 3,
    baseHeaders: {
      'Content-Type': 'application/json',
      'X-Company': 'iris-communications',
    },
  },

  // Feature Flags
  features: {
    darkMode: true,
    roleSwitch: true, // For demo purposes
    notifications: true,
    realTimeUpdates: false,
    analytics: true,
  },

  // Department List
  departments: [
    'Human Resources',
    'Communications',
    'Marketing',
    'Technology',
    'Operations',
    'Finance',
    'Customer Service',
    'Business Development',
  ],

  // Position Levels
  positions: {
    executive: ['CEO', 'CTO', 'CMO', 'CFO', 'COO'],
    director: ['HR Director', 'Communications Director', 'Marketing Director'],
    manager: ['HR Manager', 'Communications Manager', 'Project Manager'],
    specialist: ['Communications Specialist', 'Marketing Specialist', 'HR Specialist'],
    coordinator: ['HR Coordinator', 'Marketing Coordinator'],
    analyst: ['Data Analyst', 'Business Analyst', 'Financial Analyst'],
  },
} as const

export type CompanyConfig = typeof COMPANY_CONFIG
