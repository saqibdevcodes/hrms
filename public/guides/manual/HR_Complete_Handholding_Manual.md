# 📘 Iris HRMS — Complete Step-by-Step HR Administrator Hand-Holding Manual

> **Welcome to the Iris HRMS Administrative Guide!**  
> If you are new to the system or feel intimidated by dashboards, **do not worry!**  
> This manual was written specifically for you. We will hold your hand through every click, every form field, and every button so you never feel lost.

---

## 📑 Table of Contents

1. [The Golden Rule: Order of Operations](#1-the-golden-rule-order-of-operations)
2. [Task 1: Adding a New Company](#2-task-1-adding-a-new-company)
3. [Task 2: Adding a New Department](#3-task-2-adding-a-new-department)
4. [Task 3: Adding a New Designation (Job Title)](#4-task-3-adding-a-new-designation)
5. [Task 4: Creating a Work Shift & Attendance Timings](#5-task-4-creating-a-work-shift)
6. [Task 5: Onboarding a New Employee (4-Step Wizard)](#6-task-5-onboarding-a-new-employee)
   - [Step 1: Personal Information & Credentials](#step-1-personal-information)
   - [Step 2: Contact & Emergency Information](#step-2-contact--emergency-information)
   - [Step 3: Role, Shift & Machine User ID Pin](#step-3-role-shift--machine-user-id-pin)
   - [Step 4: Document Uploads & Activation](#step-4-document-uploads--activation)
7. [Task 6: Daily Attendance & Biometric Punches](#7-task-6-daily-attendance--biometric-punches)
   - [Punctuality Rules & Grace Periods](#punctuality-rules--grace-periods)
   - [Missing Punches & Regularisation](#missing-punches--regularisation)
8. [Task 7: Late Reason Submissions (Add Reason)](#8-task-7-late-reason-submissions)
9. [Task 8: Leave Management, Approvals & Annual Resets](#9-task-8-leave-management--annual-resets)
   - [Applying & Approving Leaves](#applying--approving-leaves)
   - [Using the Reset Leaves Feature](#using-the-reset-leaves-feature)
10. [Task 9: Advance Salary vs Company Loans](#10-task-9-advance-salary-vs-company-loans)
11. [Task 10: Performance Reviews & PDR Cycle](#11-task-10-performance-reviews--pdr-cycle)
12. [Task 11: Saturdays, Public Holidays & Email Broadcasting](#12-task-11-saturdays-public-holidays--broadcasting)
13. [Task 12: Helpdesk Tickets & Internal Notes](#13-task-12-helpdesk-tickets--internal-notes)
14. [HR Troubleshooting & Frequently Asked Questions](#14-hr-troubleshooting--faqs)

---

## 1. The Golden Rule: Order of Operations

> [!IMPORTANT]
> **Why can't I just add an employee right now?**  
> An employee profile cannot exist in a vacuum. It requires:
> 1. A **Company** (Who employs them?)
> 2. A **Department** (Which team do they work on?)
> 3. A **Designation** (What is their job title?)
> 4. A **Shift** (What are their working hours?)
> 5. A **Contract Type** (Permanent, Probation, or Internee?)

### The Required 6-Step Setup Sequence:

```
[ Step 1: Add Company ]
          ↓
[ Step 2: Add Department ] (Assign to Company)
          ↓
[ Step 3: Add Designation ] (Assign to Department)
          ↓
[ Step 4: Create Shift Schedule ] (9:30 AM – 6:00 PM)
          ↓
[ Step 5: Setup Contract & Leave Policy ]
          ↓
[ Step 6: Onboard Employee! 🚀 ] (All dropdowns now ready)
```

---

## 2. Task 1: Adding a New Company

### Where to click:
1. Look at the **Left Sidebar**
2. Click **Company Management**
3. In the top-right corner, click the blue button: **`+ Add Company`**

### What to fill out:
| Field Name | Is it Required? | What should I enter? | Example |
| :--- | :---: | :--- | :--- |
| **Company Name** | **YES** | Official registered legal entity name | `Iris Communications Pvt Ltd` |
| **Contact Email** | No | Official HR or inquiry email | `hr@iris.com.pk` |
| **Phone** | No | Office landline number | `042-35789000` |
| **Website** | No | Company URL | `https://iris.com.pk` |
| **Address** | No | Physical premises location | `Gulberg III, Lahore, Pakistan` |
| **Is Default Company?** | Optional | Tick this box if this is your primary organization | `☑ Tick if Main Entity` |

### What to do after saving:
Click **"Save Company"**. The modal closes and the company appears in the table.  
*Tip:* You can click the **"👥 Employees"** button on the row to assign existing staff to this company.

---

## 3. Task 2: Adding a New Department

### Where to click:
1. Left Sidebar &gt; **Department Management**
2. In the top-right corner, click **`+ Add Department`**

### What to fill out:
| Field Name | Is it Required? | What should I enter? | Example |
| :--- | :---: | :--- | :--- |
| **Department Name** | **YES** | Clear functional team name | `Software Engineering`, `HR` |
| **Select Company** | **YES** | Tick the checkbox of the company that owns it | `☑ Iris Communications` |
| **Manager Name** | No | Name of the Department Head (HOD) | `Farhan Akhtar` |
| **Description** | No | Summary of team duties | `Core web development team` |

### Hand-Holding Advice:
Can multiple companies share the same department?  
**YES!** In the modal, you can tick multiple company checkboxes.

---

## 4. Task 3: Adding a New Designation

### Where to click:
1. Left Sidebar &gt; **Designation Management**
2. Click the blue button: **`+ Add Designation`**

### What to fill out:
| Field Name | Is it Required? | What should I enter? | Example |
| :--- | :---: | :--- | :--- |
| **Designation Title** | **YES** | The official job title | `Senior UI/UX Designer`, `Accountant` |
| **Department** | **YES** | Select from the dropdown of created departments | `Creative & Design` |
| **Description** | No | Overview of role responsibilities | `Leads app user experience` |

> [!TIP]
> **What if my department is missing from the dropdown?**  
> Don't panic! It just means you haven't created that department yet. Go back to Task 2, create it, and it will immediately show in this dropdown.

---

## 5. Task 4: Creating a Work Shift

### Where to click:
1. Left Sidebar &gt; **Shift Management**
2. Click the blue button: **`+ Add Shift`**

### Why this is critical for Biometrics:
When employees scan their fingers, Iris HRMS compares their exact punch time against the Shift rules to determine whether they are On-Time, Late, or Half-Day.

### Standard Shift Timing Reference:
| Setting | Recommended Value | What it means |
| :--- | :---: | :--- |
| **Shift Name** | `General Shift (9:30 AM – 6:00 PM)` | Name visible on employee profile |
| **Start Time** | `09:30 AM` | Arrival cutoff before late arrival |
| **Grace Period** | `15 Minutes (automatic)` | Punching up to `09:45 AM` is marked On-Time / Present |
| **End Time** | `06:00 PM` | Official expected checkout punch |
| **Half-Day Start** | `10:45 AM` | Arriving after `10:45 AM` (&gt;60m late) = **0.5 Day Leave deduction** |
| **Early Out Time** | `05:00 PM` | Leaving before `05:00 PM` (&gt;60m early) = **0.5 Day Leave deduction** |

---

## 6. Task 5: Onboarding a New Employee

### Where to click:
1. Left Sidebar &gt; **Employees**
2. Click the blue button: **`+ Add Employee`** (top right)

### Step 1: Personal Information
- **Full Name:** As printed on their official National ID card.
- **Work Email:** e.g. `zainab.malik@iris.com.pk`. **This is their login username!**
- **Password & Confirm Password:** Minimum 8 characters. Give this to the employee on day 1.
- **CNIC Number:** Format `XXXXX-XXXXXXX-X` (13 digits).
- **Date of Birth, Gender & Blood Group:** Required for medical records.
- **Profile Picture:** Upload clear headshot image.
- *Click button:* **`Next: Contact & Education >`**

### Step 2: Contact & Emergency Information
- **Personal Mobile:** `03XX-XXXXXXX`.
- **Residential Address:** Current home address.
- **Emergency Contact Name & Phone:** Father, Mother, Spouse, or Sibling.
- **Relationship:** e.g. "Spouse", "Father".
- **Education:** Highest Degree, University/Institute, and Year of Passing.
- *Click button:* **`Next: Employment Details >`**

### Step 3: Role, Shift & Machine User ID Pin
- **Company, Department & Designation:** Pick from dropdowns.
- **Work Shift:** Select the shift schedule created in Task 4.
- **Line Manager:** Select their direct reporting head who approves their leaves!
- **Machine User ID (Biometric Pin):**  
  > [!IMPORTANT]
  > When the IT manager enrolls the employee's finger on the physical ZKTeco machine, the machine displays a numeric ID (e.g. `24`, `105`).  
  > You **MUST** enter that exact number here! This links their physical finger scans to their portal profile.
- **Joining Date & Basic Salary:** Official commencement date.
- **Portal Access Role:** `Employee`, `Line Manager`, or `HR`.
- *Click button:* **`Next: Final Details & Documents >`**

### Step 4: Document Uploads & Activation
- Upload front & back scans of CNIC.
- Upload Resume / Degrees / Offer Letter.
- Click the green button: **`Complete Onboarding`**!
- *Result:* Account is immediately active and ready for login!

---

## 7. Task 6: Daily Attendance & Biometric Punches

### Punctuality Rules & Grace Periods:
1. **09:30 AM to 09:45 AM (Grace Period):** Marked **PRESENT**. No quota used.
2. **09:46 AM to 10:45 AM (Late Arrival):** Marked **LATE**.
   - Employee submits an **"Add Reason"** justification for manager review.
   - If approved by the Line Manager, the late arrival penalty is waived.
   - If unapproved or missing, **0.5-Day Leave is deducted directly from the actual leave quota** (not summed or deferred to month-end).
3. **10:46 AM & Beyond:** Marked **HALF-DAY** arrival directly. 0.5-day leave is deducted directly from the actual leave quota.
4. **Checkout before 05:00 PM:** Marked **EARLY OUT**. Deducted directly as 0.5-day from actual leave quota if unexcused.

### Missing Punches & Regularisation:
If an employee forgot to punch or the biometric device was temporarily disconnected:
1. The attendance record is automatically flagged as **Incomplete / Unmarked**.
2. The employee submits an attendance regularisation justification request with details.
3. The **Line Manager** and **HR** review the request against visitor logs, gate passes, or reception confirmation.
4. Once endorsed by the Line Manager, the regularisation is approved and credits the attendance day.

---

## 8. Task 7: Late Reason Submissions (Add Reason)

When an employee is late:
1. On their attendance table, they click **"Add Reason"**.
2. They write at least 10 characters explaining the circumstances (e.g. traffic congestion, client meeting, emergency, doctor visit).
3. Their **Line Manager** reviews the request on their Dashboard under "My Team Attendance" (with a **📝 Reason Added** tag).
4. If the Line Manager endorses the reason, the late penalty is waived!
5. If unapproved, **0.5 day is deducted directly from their actual leave quota**.

> [!WARNING]
> **Next Working Day Deadline:**  
> All punch regularisation and late reason requests must be submitted by the **NEXT WORKING DAY**. Submissions beyond this deadline are automatically declined.

---

## 9. Task 8: Leave Management & Annual Resets

### Applying & Approving Leaves:
1. Staff member clicks **Leave Management &gt; + Request Leave**.
2. Picks leave type (Casual, Annual, Sick) and date range.
3. Line Manager clicks green **`✓ Approve`** or red **`✕ Reject`**.
4. Balance ledger decrements automatically.

### Using the Reset Leaves Feature:
At the start of the year (or when probationary periods end), click the pink button: **`🔄 Reset Leaves`**.  
You can choose from:
1. **Overall Company:** Resets all active employees at once.
2. **By Department:** Resets only specific selected teams.
3. **Per Employee:** Multi-select specific individual staff members.

---

## 10. Task 9: Advance Salary vs Company Loans

| Feature | Advance Salary | Company Loan |
| :--- | :--- | :--- |
| **Where to find** | Sidebar &gt; `Advance Salary` | Sidebar &gt; `Loan` |
| **Purpose** | Short-term emergency cash | Large financial assistance |
| **Deduction Period** | **One single month** (deducted in full from upcoming payroll) | **Spread across multiple months** (e.g. 6 to 12 monthly installments) |
| **Installment calculation** | 100% of amount | Auto-calculated (e.g. 120,000 ÷ 12 = 10,000/mo) |
| **Tracking** | Marked as Deducted upon payroll disbursement | Real-time balance ledger tracking Remaining Amount |

---

## 11. Task 10: Performance Reviews & PDR Cycle

Iris HRMS follows a clear 4-stage appraisal workflow:

1. **Stage 1: HR Cycle Launch**
   - Go to **Performance / PDR**.
   - Create cycle: e.g. *"Annual Appraisal 2026"*.
   - Set Employee Submission Deadline and Line Manager Deadline.
2. **Stage 2: Employee Self-Review**
   - Employee logs in, enters key accomplishments, self-rating, and submits.
3. **Stage 3: Line Manager Evaluation**
   - Manager reviews self-scores, inputs official ratings and constructive feedback.
4. **Stage 4: HR Moderation & Lock**
   - HR reviews bell-curve distribution, approves salary increments, locks cycle, and exports PDF summary.

---

## 12. Task 11: Saturdays, Public Holidays & Broadcasting

### Adding Public Holidays:
1. Sidebar &gt; **Off Days**.
2. Click **`+ Add Off Day`**.
3. Choose single date (e.g. *Independence Day*) or tick **"Use Date Range"** for multi-day holidays (e.g. *Eid-ul-Fitr*).
4. Click **"Broadcast Chart"** to send an official announcement email to all employees in 1 click!

### The Saturday Planning Generator:
Iris operates on alternating working/off Saturdays. To set up the whole year:
1. Click the orange button: **`Generate Off Saturdays`**.
2. Set date range (e.g. `01/01/2026` to `31/12/2026`).
3. Choose whether the 1st Saturday is OFF or Working.
4. Click **Generate**! All 26 off Saturdays are generated automatically in 2 seconds.

---

## 13. Task 12: Helpdesk Tickets & Internal Notes

1. Employees raise support tickets for HR, IT, or Admin assistance.
2. Category, priority, and attachments can be submitted.
3. **Internal Notes vs Public Replies:**
   - **Internal Note:** Yellow badge. Visible **only** to HR and Helpdesk staff (private investigation notes).
   - **Public Reply:** Sent directly to the employee's portal with email alert.

---

## 14. HR Troubleshooting & FAQs

### Q1: An employee came to the office, but their status shows Absent. What happened?
> **Check 2 things:**  
> 1. Did the biometric device sync? Check the device heartbeat status under *ZKTeco Devices*.  
> 2. Does their **Machine User ID** in their employee profile match their thumb enrollment ID on the machine? If not, edit the profile and correct the ID.

### Q2: Can an employee belong to multiple companies?
> **YES!** Go to *Company Management*, find the company, click the **"👥 Employees"** button, and tick the employee's name.

### Q3: How do I change an employee's password if they forget it?
> Go to *Employees*, open the employee's detail view, click **"Reset Password"**, enter a new temporary password, and click Save.

### Q4: An employee has 0 leaves left, what happens to their late arrival deductions?
> If leave balances are zero, subsequent half-day deductions automatically convert to **Unpaid Leave** and deduct proportionally from their monthly basic salary.

---

*Document Version: 2.0.1 — Prepared for Iris Communications HR Department.*
