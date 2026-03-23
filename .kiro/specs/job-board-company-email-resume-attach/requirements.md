# Requirements Document

## Introduction

This feature enhances the job board in two ways:

1. **Company Email on Job Listings** — A `companyEmail` field is added to the `Job` model so that hiring contact emails can be stored alongside job data. The email is displayed on the `JobCard` and automatically pre-filled in the `EmailGeneratorModal`, removing the need for users to type it manually.

2. **Resume Attachment When Sending Applications** — When a user opens the `EmailGeneratorModal` and clicks "Send Email", the system sends the application email via a backend email service that attaches the user's uploaded resume PDF. This replaces the current `mailto:` approach (which cannot carry attachments) for users who have a resume on file.

## Glossary

- **Job**: A job listing document stored in MongoDB, represented by the `Job` Mongoose model.
- **JobCard**: The React component that renders a single job listing in the job board UI.
- **EmailGeneratorModal**: The React modal component that generates an AI-drafted application email and allows the user to send it.
- **Resume**: A user-uploaded resume document stored in MongoDB, represented by the `Resume` Mongoose model. Contains `fileUrl` (server file path), `fileName`, and `resumeData`.
- **EmailService**: The server-side service (`server/src/services/emailService.js`) responsible for sending emails with optional attachments via a mail transport.
- **JobController**: The Express controller (`server/src/controllers/jobController.js`) that handles job-related API endpoints.
- **Applicant**: An authenticated user who is applying for a job.
- **companyEmail**: A required email address field on a `Job` document representing the hiring contact for that listing.
- **ChatController**: The Express controller (`server/src/controllers/chatController.js`) that handles chat message API endpoints.
- **MessageInput**: The React component that renders the message composition area in the chat UI.
- **ChatInterface**: The React component that renders the full chat UI including the conversation list and message thread.
- **Sender**: An authenticated user who is composing and sending a chat message.
- **Attachment**: A PDF file selected by the `Sender` to be included with a chat message.

---

## Requirements

### Requirement 1: Store Company Email in Job Model

**User Story:** As an administrator seeding or creating job listings, I want to store a company hiring email address with each job, so that applicants can contact the right person without manual lookup.

#### Acceptance Criteria

1. THE `Job` model SHALL include a required `companyEmail` field of type String that stores a valid email address format.
2. WHEN a job is created without a `companyEmail` value, THE `Job` model SHALL reject the document and return a validation error.
3. WHEN a job is fetched via `GET /api/jobs` or `GET /api/jobs/:id`, THE `JobController` SHALL include the `companyEmail` field in the response payload.

---

### Requirement 2: Display Company Email on JobCard

**User Story:** As a student browsing job listings, I want to see the company's hiring email on the job card, so that I know who to contact before opening the application modal.

#### Acceptance Criteria

1. WHEN a `Job` object with a non-empty `companyEmail` is passed to `JobCard`, THE `JobCard` SHALL render the `companyEmail` value visibly within the card.
2. WHEN a `Job` object with no `companyEmail` is passed to `JobCard`, THE `JobCard` SHALL render without a company email section and without displaying an empty or broken UI element.

---

### Requirement 3: Pre-fill Company Email in EmailGeneratorModal

**User Story:** As a student generating an application email, I want the company email field to be pre-filled from the job listing, so that I do not have to type it manually.

#### Acceptance Criteria

1. WHEN `EmailGeneratorModal` is opened for a `Job` that has a `companyEmail`, THE `EmailGeneratorModal` SHALL initialise the company email input field with the value of `job.companyEmail`.
2. WHEN `EmailGeneratorModal` is opened for a `Job` that has no `companyEmail`, THE `EmailGeneratorModal` SHALL initialise the company email input field as an empty string.
3. THE `Applicant` SHALL be able to edit the pre-filled company email value in the input field before sending.

---

### Requirement 4: Send Application Email with Resume Attachment via Backend

**User Story:** As a student sending an application email, I want my uploaded resume to be attached automatically, so that the hiring manager receives my credentials without extra steps.

#### Acceptance Criteria

1. WHEN the `Applicant` clicks "Send Email" in `EmailGeneratorModal` and a valid `companyEmail` is present, THE `EmailGeneratorModal` SHALL call the `POST /api/jobs/:id/send-email` endpoint with the email body and recipient address.
2. WHEN `POST /api/jobs/:id/send-email` is called and the `Applicant` has an uploaded resume on file, THE `JobController` SHALL instruct `EmailService` to send the email to the recipient with the resume file attached.
3. WHEN `POST /api/jobs/:id/send-email` is called and the `Applicant` has no resume on file, THE `JobController` SHALL instruct `EmailService` to send the email to the recipient without an attachment.
4. WHEN `EmailService` successfully delivers the email, THE `JobController` SHALL return a `200` response with `{ success: true }`.
5. IF `EmailService` fails to deliver the email, THEN THE `JobController` SHALL return a `500` response with a descriptive error message.
6. WHILE the email send request is in progress, THE `EmailGeneratorModal` SHALL display a loading indicator on the "Send Email" button and disable further clicks.

---

### Requirement 5: Resume Attachment UI Controls

**User Story:** As a student, I want to see whether my resume will be attached before I send the email, so that I can make an informed decision.

#### Acceptance Criteria

1. WHEN `EmailGeneratorModal` is opened and the `Applicant` has a resume on file, THE `EmailGeneratorModal` SHALL display the resume file name and an indicator confirming it will be attached.
2. WHEN `EmailGeneratorModal` is opened and the `Applicant` has no resume on file, THE `EmailGeneratorModal` SHALL display a notice informing the `Applicant` that no resume will be attached and suggesting they upload one.
3. THE `EmailGeneratorModal` SHALL fetch the `Applicant`'s latest resume metadata from `GET /api/resumes/latest` on mount to determine attachment availability.

---

### Requirement 6: Update Job Seeder with Sample Company Emails

**User Story:** As a developer, I want the job seeder to include sample `companyEmail` values, so that the feature is demonstrable in a development environment without manual data entry.

#### Acceptance Criteria

1. WHEN the job seeder script is executed, THE seeder SHALL insert `companyEmail` values for all seeded job documents.
2. THE seeded `companyEmail` values SHALL follow the format `careers@<company-domain>.com` or a similarly realistic pattern.

---

### Requirement 7: PDF Attachment in Chat Messages

**User Story:** As a user sending a chat message, I want to attach a PDF file to my message, so that I can share documents like resumes or reports directly in the conversation.

#### Acceptance Criteria

1. THE `MessageInput` component SHALL render a file picker button that allows the `Sender` to select a PDF file from their device.
2. WHEN the `Sender` selects a file that is not a PDF, THE `MessageInput` SHALL display an error notice and reject the file without attaching it.
3. WHEN the `Sender` selects a PDF file larger than 5MB, THE `MessageInput` SHALL display an error notice and reject the file without attaching it.
4. WHEN the `Sender` selects a valid PDF file, THE `MessageInput` SHALL display the file name as a preview indicating it will be sent with the message.
5. THE `Sender` SHALL be able to remove a selected attachment before sending by clicking a dismiss control on the file preview.
6. WHEN the `Sender` submits a message with an attached PDF, THE `MessageInput` SHALL send the message content and file as `multipart/form-data` to `POST /api/chat/:userId`.
7. WHEN `POST /api/chat/:userId` receives a request with a PDF attachment, THE `ChatController` SHALL use the existing upload middleware to store the file and persist the file path in the `Message` document.
8. WHEN `POST /api/chat/:userId` receives a request without an attachment, THE `ChatController` SHALL create the `Message` document with no attachment field, preserving existing behaviour.
9. WHEN a message containing an attachment is rendered in `ChatInterface`, THE `ChatInterface` SHALL display a downloadable PDF link alongside the message text.
10. IF the file upload fails on the server, THEN THE `ChatController` SHALL return a `400` response with a descriptive error message and SHALL NOT create a `Message` document.
11. THE `Message` model SHALL include an optional `attachmentUrl` field of type String and an optional `attachmentName` field of type String to store the uploaded file path and original file name respectively.
