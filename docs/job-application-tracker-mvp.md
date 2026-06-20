# Personal Job Application Tracker — MVP Project Spec

## 1. Project Overview

The **Personal Job Application Tracker** is a small full-stack web application that helps users manage their job applications in one place.

Users can add job applications, update application status, track recruiter/contact details, record follow-up dates, write notes, and view a simple dashboard summary of their job search progress.

This project is designed as a **3–4 day MVP** and should stay simple, practical, and easy to finish.

---

## 2. Problem Statement

When applying for many jobs, it becomes difficult to remember:

- Which companies were applied to
- What stage each application is in
- Which recruiter contacted the user
- When to follow up
- What salary range was discussed
- What notes were mentioned during the hiring process

This app solves that problem by giving the user one simple place to track all job applications and follow-up actions.

---

## 3. Target User

The target user is a job seeker who is applying to multiple companies and wants a simple way to organize their job search.

Example user:

> A software developer applying for multiple roles who needs to track companies, recruiters, interview stages, salary expectations, and follow-up dates.

---

## 4. MVP Goal

The MVP goal is to build a functional web app where the user can:

1. Add a job application
2. View all job applications
3. Edit job application details
4. Delete a job application
5. Update application status
6. Track recruiter/contact information
7. Track follow-up dates
8. Search and filter applications
9. View dashboard statistics
10. Write notes for each application

---

## 5. Core Features

## 5.1 Dashboard

The dashboard provides a quick overview of the user's job search progress.

### Included Dashboard Stats

- Total applications
- Saved applications
- Applied applications
- Interviewing applications
- Offers
- Rejected applications
- Applications needing follow-up
- Overdue follow-ups

### Dashboard Sections

#### Summary Cards

Example:

```text
Total Applications: 24
Interviewing: 5
Need Follow-up: 3
Rejected: 8
Offers: 1
```

#### Recent Applications

Show the latest applications added by the user.

#### Follow-up List

Show applications where the follow-up date is:

- Today
- Upcoming
- Overdue

---

## 5.2 Job Application Management

The user can create, view, update, and delete job applications.

### Add Job Application

The user can add a new job application with the following fields:

- Company name
- Job title
- Job URL
- Location
- Work type
- Employment type
- Salary minimum
- Salary maximum
- Currency
- Application status
- Applied date
- Follow-up date
- Recruiter/contact name
- Recruiter/contact email
- Recruiter/contact phone
- Notes

### View Applications

The user can view all job applications in a table or card layout.

Suggested list fields:

- Company
- Job title
- Location
- Status
- Applied date
- Follow-up date
- Salary range
- Actions

### Edit Application

The user can update application details such as:

- Status
- Salary range
- Follow-up date
- Recruiter/contact details
- Notes
- Job URL
- Location

### Delete Application

The user can delete an application with a confirmation message.

Example:

```text
Are you sure you want to delete this application?
```

---

## 5.3 Application Status Tracking

Each job application must have a status.

### MVP Status Options

- Saved
- Applied
- Recruiter Contacted
- Recruiter Call
- Technical Interview
- Final Interview
- Offer
- Rejected
- Withdrawn
- Ghosted

### Status Update

The user can update the status using a dropdown.

Example flow:

```text
Applied → Recruiter Call → Technical Interview → Final Interview → Offer
```

Drag-and-drop Kanban is not required for the MVP.

---

## 5.4 Search and Filter

The user can search and filter job applications.

### Search By

- Company name
- Job title
- Location
- Recruiter name
- Notes

### Filter By

- Status
- Location
- Work type
- Employment type
- Follow-up needed

### Sort By

- Newest first
- Oldest first
- Follow-up date
- Company name
- Status
- Salary range

---

## 5.5 Recruiter / Contact Tracking

Each job application can store recruiter or contact information.

### Contact Fields

- Name
- Email
- Phone
- LinkedIn URL
- Notes

### MVP Rule

For the MVP, one job application can have one main recruiter/contact.

A separate contact management system is not required for the first version.

---

## 5.6 Follow-up Tracking

Each application can have a follow-up date.

### Follow-up Status Logic

The app should calculate follow-up status based on the follow-up date:

- No follow-up date
- Follow-up upcoming
- Follow-up due today
- Follow-up overdue

### Follow-up Dashboard

The dashboard should show applications that need attention.

Example:

```text
Due Today:
- Follow up with recruiter about Full Stack Developer role

Overdue:
- Follow up with HR about technical interview result

Upcoming:
- Follow up next Monday about final interview
```

Email reminders are not required for the MVP.

---

## 5.7 Notes

Each application should have a notes field.

The user can use notes to store:

- Recruiter comments
- Interview details
- Salary discussion
- Work eligibility notes
- Technical test details
- Follow-up messages
- Personal thoughts about the company

Example:

```text
Recruiter said there will be 3 interview stages:
1. Online technical discussion
2. Online experience interview
3. Onsite coding test
```

---

## 6. Pages

## 6.1 Dashboard Page

Route:

```text
/dashboard
```

Purpose:

Show job search summary, recent applications, and follow-up reminders.

Includes:

- Summary cards
- Recent applications
- Follow-up due today
- Overdue follow-ups
- Quick link to add new application

---

## 6.2 Applications List Page

Route:

```text
/applications
```

Purpose:

Show all job applications.

Includes:

- Search bar
- Status filter
- Sort option
- Applications table/card list
- Add application button

---

## 6.3 Add Application Page

Route:

```text
/applications/new
```

Purpose:

Create a new job application.

Includes:

- Application form
- Validation
- Save button
- Cancel button

---

## 6.4 Application Detail Page

Route:

```text
/applications/:id
```

Purpose:

Show full details of one application.

Includes:

- Company and job title
- Status
- Salary range
- Location
- Job URL
- Recruiter/contact details
- Follow-up date
- Notes
- Edit button
- Delete button

---

## 6.5 Edit Application Page

Route:

```text
/applications/:id/edit
```

Purpose:

Update an existing job application.

Includes:

- Pre-filled application form
- Save changes button
- Cancel button

---

## 7. Suggested Tech Stack

## Frontend

- React
- Vite
- React Router
- Tailwind CSS or normal CSS
- Axios or Fetch API

## Backend

- Node.js
- Express.js
- Prisma ORM
- SQLite for local development
- Zod for validation

## Database

- SQLite for MVP
- PostgreSQL can be added later if deployed

---

## 8. Database Design

## 8.1 JobApplication Table

```text
JobApplication
- id
- companyName
- jobTitle
- jobUrl
- location
- workType
- employmentType
- salaryMin
- salaryMax
- currency
- status
- appliedDate
- followUpDate
- contactName
- contactEmail
- contactPhone
- contactLinkedIn
- notes
- createdAt
- updatedAt
```

## 8.2 Status Enum

```text
SAVED
APPLIED
RECRUITER_CONTACTED
RECRUITER_CALL
TECHNICAL_INTERVIEW
FINAL_INTERVIEW
OFFER
REJECTED
WITHDRAWN
GHOSTED
```

## 8.3 Work Type Enum

```text
ONSITE
HYBRID
REMOTE
```

## 8.4 Employment Type Enum

```text
FULL_TIME
PART_TIME
CONTRACT
INTERNSHIP
FREELANCE
```

---

## 9. API Endpoints

## 9.1 Dashboard

### Get dashboard summary

```http
GET /api/dashboard
```

Returns:

- Total applications
- Count by status
- Follow-ups due today
- Overdue follow-ups
- Recent applications

---

## 9.2 Applications

### Get all applications

```http
GET /api/applications
```

Optional query parameters:

```text
search
status
workType
employmentType
sortBy
```

### Get one application

```http
GET /api/applications/:id
```

### Create application

```http
POST /api/applications
```

### Update application

```http
PUT /api/applications/:id
```

### Delete application

```http
DELETE /api/applications/:id
```

---

## 10. Validation Rules

## Required Fields

- Company name
- Job title
- Status

## Optional Fields

- Job URL
- Location
- Salary range
- Applied date
- Follow-up date
- Contact details
- Notes

## Validation Logic

- Company name cannot be empty
- Job title cannot be empty
- Salary minimum cannot be greater than salary maximum
- Follow-up date can be empty
- Job URL should be a valid URL if provided
- Email should be valid if provided

---

## 11. MVP User Flow

## Add New Application

1. User opens Applications page
2. User clicks “Add Application”
3. User fills in job details
4. User clicks “Save”
5. App validates the form
6. App saves the application
7. User is redirected to the application detail page or list page

## Update Application Status

1. User opens an application
2. User clicks edit
3. User changes status
4. User saves changes
5. Dashboard stats update automatically

## Track Follow-up

1. User adds a follow-up date
2. App checks if the date is upcoming, today, or overdue
3. Dashboard shows the application in the follow-up section

---

## 12. Out of Scope for MVP

The following features should not be built in the first version:

- Login/register
- Multi-user support
- Email reminders
- Calendar integration
- AI resume matching
- Resume upload
- Cover letter generator
- Chrome extension
- Drag-and-drop Kanban board
- Complex analytics
- File attachments
- Company research automation
- Interview question bank
- Offer comparison system

These can be added later after the MVP is complete.

---

## 13. Future Improvements

Possible improvements after the MVP:

- User authentication
- Kanban board view
- Email reminders
- Calendar interview reminders
- Resume version tracking
- Cover letter notes
- Job description saving
- Interview preparation checklist
- Offer comparison
- CSV export
- Deployment to Render, Railway, or Vercel
- PostgreSQL database

---

## 14. 3–4 Day Development Plan

## Day 1 — Project Setup and Basic CRUD

Goals:

- Set up frontend with React + Vite
- Set up backend with Express
- Set up Prisma + SQLite
- Create JobApplication model
- Create API endpoints
- Build add application form
- Build applications list page

Deliverables:

- User can create a job application
- User can view all job applications

---

## Day 2 — Edit, Delete, Detail Page, and Status

Goals:

- Build application detail page
- Build edit application page
- Add delete function
- Add status dropdown
- Add validation

Deliverables:

- User can view one application
- User can edit application details
- User can delete application
- User can update status

---

## Day 3 — Dashboard, Search, Filter, Follow-up Logic

Goals:

- Build dashboard summary
- Add search
- Add status filter
- Add follow-up date logic
- Show overdue and upcoming follow-ups

Deliverables:

- User can search applications
- User can filter by status
- User can see dashboard stats
- User can see follow-up reminders inside the app

---

## Day 4 — UI Polish and README

Goals:

- Improve layout and styling
- Add empty states
- Add loading states
- Add error messages
- Test main flows
- Write README
- Add screenshots if possible

Deliverables:

- App looks clean
- Main flows work properly
- Project is ready to show in a portfolio

---

## 15. Definition of Done

The MVP is considered complete when:

- [ ] User can add a job application
- [ ] User can view all applications
- [ ] User can view one application detail page
- [ ] User can edit an application
- [ ] User can delete an application
- [ ] User can update application status
- [ ] User can search applications
- [ ] User can filter applications by status
- [ ] User can add recruiter/contact details
- [ ] User can add follow-up date
- [ ] Dashboard shows application summary
- [ ] Dashboard shows follow-ups due today
- [ ] Dashboard shows overdue follow-ups
- [ ] Form validation works
- [ ] Empty states are shown when there is no data
- [ ] README or project documentation is included

---

## 16. Portfolio Description

A full-stack job application tracker that helps users manage job applications, recruiter contacts, interview stages, salary expectations, follow-up dates, and application notes.

The app includes CRUD operations, dashboard statistics, status tracking, search/filter functionality, and follow-up reminders.

---

## 17. Recommended MVP Name Ideas

- JobTrackr
- ApplyBoard
- CareerLog
- HireTrail
- Application Hub
- Job Hunt Tracker
