type FormGuide = {
  title: string
  intro: string
  items: Array<{ label: string; text: string }>
}

export const formGuides = {
  company: {
    title: 'Company setup notepad',
    intro:
      'Create the company profile used to organize employees and company-specific HR settings.',
    items: [
      {
        label: 'Company name',
        text: 'Use a clear, unique name that staff will recognize when selecting a company.',
      },
      {
        label: 'Contact details',
        text: 'Email, phone and website are optional. Use the company’s official contact details.',
      },
      {
        label: 'Description and address',
        text: 'Add a short introduction and office address if available. You can update them later.',
      },
      {
        label: 'After saving',
        text: 'Use Employees on the company row to assign staff. Select this company when setting up its departments, contract types, shifts and leave policies.',
      },
    ],
  },
  department: {
    title: 'Department setup notepad',
    intro:
      'Create a department that employees can be assigned to, such as Finance or Human Resources.',
    items: [
      {
        label: 'Name and companies',
        text: 'Enter a unique department name and select every company that uses this department.',
      },
      {
        label: 'Manager',
        text: 'Enter the department manager’s name if known. This field is optional.',
      },
      {
        label: 'Description',
        text: 'Briefly explain what the department does to help staff choose the correct one.',
      },
    ],
  },
  designation: {
    title: 'Designation setup notepad',
    intro: 'A designation is an employee’s job title, such as Accountant or Team Lead.',
    items: [
      {
        label: 'Designation title',
        text: 'Use the job title that should appear in employee records.',
      },
      {
        label: 'Department',
        text: 'Select the department associated with this role, if applicable.',
      },
      {
        label: 'Description',
        text: 'Summarize the role’s main responsibilities so similar titles are easy to distinguish.',
      },
    ],
  },
  employmentType: {
    title: 'Employment type notepad',
    intro: 'Define a working arrangement that can be selected when adding or updating an employee.',
    items: [
      {
        label: 'Name',
        text: 'Use a familiar category, such as Full-Time, Part-Time or Consultant.',
      },
      { label: 'Companies', text: 'Select the companies where this employment type is available.' },
      {
        label: 'Description',
        text: 'Explain when to use this category and any relevant working arrangement.',
      },
    ],
  },
  contractType: {
    title: 'Contract type notepad',
    intro: 'Define the contract category and its duration for employee records.',
    items: [
      {
        label: 'Name and companies',
        text: 'Give the contract a clear name and select the companies that use it.',
      },
      {
        label: 'Duration and unit',
        text: 'Enter a whole number from 1 to 120, then choose Months or Years. For example, enter 3 and Months for a three-month contract.',
      },
      {
        label: 'Description and status',
        text: 'Describe when this contract is used. Check the status before saving.',
      },
    ],
  },
  leavePolicy: {
    title: 'Leave policy notepad',
    intro: 'Set the leave allowances for a policy that can be assigned to employees.',
    items: [
      {
        label: 'Name and companies',
        text: 'Use a recognizable policy name and select the companies that use it.',
      },
      {
        label: 'Leave allowances',
        text: 'Enter the number of days allowed for Annual, Sick and Casual Leave separately. Each value can be from 0 to 365.',
      },
      {
        label: 'Zero allowance',
        text: 'Enter 0 when a leave category has no allowance under this policy. Review all three values before saving.',
      },
    ],
  },
  offDay: {
    title: 'Off day notepad',
    intro: 'Record a holiday or other scheduled non-working day.',
    items: [
      {
        label: 'Single date',
        text: 'Choose the day and enter a reason, such as Public Holiday or Office Closure.',
      },
      {
        label: 'Multiple dates',
        text: 'When adding a date range, every date from the first day through the end date is included. Review the range before saving.',
      },
    ],
  },
  leaveRequest: {
    title: 'Leave request notepad',
    intro: 'Provide the dates and reason needed to review your leave request.',
    items: [
      { label: 'Leave type', text: 'Choose Annual, Sick or Casual Leave to match your request.' },
      {
        label: 'Dates',
        text: 'Choose the first and last day of leave. For one day, use the same date in both fields.',
      },
      {
        label: 'Reason and comments',
        text: 'Explain the request in 10 to 500 characters. Use Additional Comments for any extra details the reviewer needs.',
      },
    ],
  },
  advanceSalary: {
    title: 'Advance salary request notepad',
    intro: 'Provide the details needed to review your advance salary request.',
    items: [
      {
        label: 'Number of days',
        text: 'Enter how many days of salary you are requesting in advance, starting from 1.',
      },
      {
        label: 'Reason',
        text: 'Briefly explain why you need the advance. After submitting, check the request’s status in the list.',
      },
    ],
  },
  loan: {
    title: 'Loan request notepad',
    intro: 'Provide the amount, repayment period and reason for your request.',
    items: [
      {
        label: 'Amount and tenure',
        text: 'Enter the amount requested and the repayment period in months.',
      },
      {
        label: 'Reason',
        text: 'Explain the purpose of the request and check the values before submitting it for review.',
      },
    ],
  },
  document: {
    title: 'Document upload notepad',
    intro: 'Give the document a clear name so staff can find it in the document list.',
    items: [
      {
        label: 'Name and description',
        text: 'Use a recognizable title and briefly explain what the document contains or when to use it.',
      },
      {
        label: 'File',
        text: 'Choose a PDF or Word document (.pdf, .doc or .docx). Confirm you selected the correct version before adding it.',
      },
    ],
  },
  event: {
    title: 'Event planning notepad',
    intro:
      'Work through the sections to record the event and organize the people responsible for it.',
    items: [
      {
        label: 'Basics and timing',
        text: 'Enter a title, host, event type, start date and time. Add an end date for a multi-day event.',
      },
      {
        label: 'Location',
        text: 'Choose Online, Offline or Hybrid, then provide the relevant venue or meeting details.',
      },
      {
        label: 'Requirements and team',
        text: 'Add the items needed for the event and assign the department staff responsible for them.',
      },
      {
        label: 'Before creating',
        text: 'Check the dates, assignments and event details. Creating the event also notifies assigned staff.',
      },
    ],
  },
  eventType: {
    title: 'Event type notepad',
    intro: 'Add a reusable category to the event creation form.',
    items: [
      {
        label: 'Name',
        text: 'Use a short category name, such as Workshop, Training or Conference, that organizers can recognize.',
      },
      {
        label: 'Check existing options',
        text: 'Review the list first so the same event type is not added under a slightly different name.',
      },
    ],
  },
  venue: {
    title: 'Venue setup notepad',
    intro: 'Save a location that organizers can select when creating an event.',
    items: [
      {
        label: 'Name',
        text: 'Use a recognizable room or location name, such as Main Conference Room.',
      },
      {
        label: 'Capacity and address',
        text: 'Enter the number of people the venue can accommodate and its location, if known.',
      },
    ],
  },
  requirementCategory: {
    title: 'Requirement category notepad',
    intro: 'Create a parent category to organize event requirements.',
    items: [
      { label: 'Category name', text: 'Use a broad group, such as Catering or Equipment.' },
      {
        label: 'Next step',
        text: 'After saving, use Add Child Option to add specific items under this category.',
      },
    ],
  },
  requirementOption: {
    title: 'Requirement option notepad',
    intro: 'Add a specific item under the selected requirement category.',
    items: [
      {
        label: 'Option name',
        text: 'Name the item clearly, such as Projector under Equipment or Lunch under Catering.',
      },
      {
        label: 'How it is used',
        text: 'Organizers can select this requirement when planning an event and assign staff to arrange it.',
      },
    ],
  },
  pdrCycle: {
    title: 'PDR cycle notepad',
    intro: 'A cycle groups performance reviews for a shared review period.',
    items: [
      {
        label: 'Cycle name',
        text: 'Include the period in the name, such as 2026 Annual Review, so reviewers can identify it easily.',
      },
      {
        label: 'Dates and description',
        text: 'Add the period’s start and end dates and a short description if needed.',
      },
      {
        label: 'After creating',
        text: 'Select this cycle when creating PDRs. Employee selection and phase deadlines are set on the Create PDRs page.',
      },
    ],
  },
  pdrCreate: {
    title: 'PDR creation notepad',
    intro: 'Create performance reviews for the selected employees in a review cycle.',
    items: [
      {
        label: 'Company and cycle',
        text: 'Choose the company and review cycle first. Create a new cycle if the required period is missing.',
      },
      {
        label: 'Employees',
        text: 'Select the employees who should receive a PDR and check the selection before continuing.',
      },
      {
        label: 'Phase deadlines',
        text: 'Set the deadlines for each review phase and check the summary before creating the reviews.',
      },
    ],
  },
  employeePersonal: {
    title: 'Employee profile notepad',
    intro: 'Complete each step, then review the information before creating the employee.',
    items: [
      {
        label: 'Personal information',
        text: 'Enter the employee’s name and identity details carefully, using their official records.',
      },
      {
        label: 'Required fields',
        text: 'Complete fields marked with an asterisk. Use Next to continue; you can go back to correct earlier details.',
      },
    ],
  },
  employeeContact: {
    title: 'Contact and education notepad',
    intro: 'Record the employee’s contact details and educational background.',
    items: [
      {
        label: 'Contact details',
        text: 'Check email addresses, phone numbers and addresses for accuracy.',
      },
      {
        label: 'Education',
        text: 'Enter the employee’s qualifications and institute details as shown in their records.',
      },
    ],
  },
  employeeEmployment: {
    title: 'Employment details notepad',
    intro: 'Connect the employee to the correct company and HR settings.',
    items: [
      {
        label: 'Companies first',
        text: 'Select the employee’s companies before choosing a department, employment type, contract type, shift and leave policy.',
      },
      {
        label: 'Assignments',
        text: 'Choose the options that match the employee’s agreed role and working arrangement. Available options depend on the selected companies.',
      },
    ],
  },
  employeeFinal: {
    title: 'Final details notepad',
    intro: 'Complete the remaining details and review the profile before saving.',
    items: [
      {
        label: 'Emergency contact, documents and benefits',
        text: 'Provide a contact who can be reached in an emergency. Use the employee’s supporting records for benefits and select the correct files when uploading documents.',
      },
      {
        label: 'Final check',
        text: 'Review names, contact details, company assignments and employment settings. Resolve any highlighted errors before creating the employee.',
      },
    ],
  },
  device: {
    title: 'Attendance device notepad',
    intro: 'Use the connection details configured on the physical attendance device.',
    items: [
      {
        label: 'Device ID and name',
        text: 'Use a unique ID and a location-based name, such as Main Entrance, so devices are easy to identify.',
      },
      {
        label: 'IP address and port',
        text: 'Enter the device’s network address and configured port. Ask your IT team if you are unsure of these values.',
      },
      {
        label: 'Other details',
        text: 'Enter the model, serial number and device password if applicable. Check the connection after adding the device.',
      },
    ],
  },
  deviceEmployee: {
    title: 'Device employee notepad',
    intro: 'Add an employee record to the device named at the top of this form.',
    items: [
      {
        label: 'Employee identifiers',
        text: 'Use the correct employee ID and attendance-machine employee number so punches can be matched to the right person.',
      },
      {
        label: 'Name',
        text: 'Enter the employee’s first and last name, and check the selected device before adding the record.',
      },
    ],
  },
  announcement: {
    title: 'Announcement notepad',
    intro: 'Prepare a message for the users selected in Target Audience.',
    items: [
      {
        label: 'Title and message',
        text: 'Use a short title, then explain what is happening, when it applies and any action staff should take.',
      },
      {
        label: 'Audience',
        text: 'All Users sends the announcement broadly. Choose a specific role when the message applies only to that group.',
      },
      {
        label: 'Before broadcasting',
        text: 'Review the message and selected audience before clicking Broadcast.',
      },
    ],
  },
  ticket: {
    title: 'Support ticket notepad',
    intro: 'Give the support team enough detail to understand and resolve your request.',
    items: [
      {
        label: 'Subject, service and company',
        text: 'Summarize the issue, choose the relevant service, and check the company if a company selector is shown.',
      },
      {
        label: 'Priority and impact',
        text: 'Choose the urgency and who is affected so the team can assess the request.',
      },
      {
        label: 'Description and attachments',
        text: 'Explain what happened, what you expected and what you have tried. Attach relevant screenshots or documents when helpful.',
      },
    ],
  },
  calendarEvent: {
    title: 'Calendar event notepad',
    intro: 'Add an event to the calendar using a name that is easy to recognize.',
    items: [
      {
        label: 'Title and color',
        text: 'Enter a short event title and select a color to distinguish it on the calendar.',
      },
      {
        label: 'Dates',
        text: 'Choose the event’s start and end dates, and check the period before adding it.',
      },
    ],
  },
  attendanceReason: {
    title: 'Attendance reason notepad',
    intro: 'Explain the attendance entry shown in this form.',
    items: [
      {
        label: 'Check the record',
        text: 'Confirm the employee, date and punch times before entering a reason.',
      },
      {
        label: 'Reason',
        text: 'Briefly explain the circumstances and include any details needed to review this attendance entry.',
      },
    ],
  },
} satisfies Record<string, FormGuide>

export type FormGuideKey = keyof typeof formGuides
