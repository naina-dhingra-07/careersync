# Tasks

## Task List

- [ ] 1 Add companyEmail to Job model and seeder
  - [ ] 1.1 Add required `companyEmail` field (String, email regex validation) to `server/src/models/Job.js`
  - [ ] 1.2 Update `server/src/seeders/jobSeeder.js` — add `careers@<domain>.com` email for all 20 job entries

- [ ] 2 Implement EmailService.sendApplicationEmail
  - [ ] 2.1 Install `nodemailer` in `server/` (`npm install nodemailer`)
  - [ ] 2.2 Add `static async sendApplicationEmail(to, subject, body, attachmentPath, attachmentName)` to `server/src/services/emailService.js` using nodemailer SMTP transport (env vars: `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`); include attachment only when `attachmentPath` is provided

- [ ] 3 Add POST /api/jobs/:id/send-email endpoint
  - [ ] 3.1 Add `exports.sendApplicationEmail` handler to `server/src/controllers/jobController.js` — fetch job (404 if missing), fetch user's latest resume, call `EmailService.sendApplicationEmail`, return 200 or 500
  - [ ] 3.2 Register the route `POST /api/jobs/:id/send-email` in the jobs router with auth middleware

- [ ] 4 Add GET /api/resumes/latest endpoint
  - [ ] 4.1 Add `exports.getLatestResume` handler to `server/src/controllers/resumeController.js` — return most recent resume for `req.user.id` or `null`
  - [ ] 4.2 Register the route `GET /api/resumes/latest` in the resumes router with auth middleware

- [ ] 5 Update JobCard to display companyEmail
  - [ ] 5.1 In `client/src/components/jobs/JobCard.jsx`, conditionally render a `<Mail>` icon row with `job.companyEmail` when the field is truthy

- [ ] 6 Update EmailGeneratorModal
  - [ ] 6.1 Initialise `companyEmail` state from `job.companyEmail ?? ''` on mount
  - [ ] 6.2 On mount, call `GET /api/resumes/latest`; store resume filename and availability in state
  - [ ] 6.3 Render attachment status badge (filename + "will be attached") or "no resume" notice based on resume state
  - [ ] 6.4 Replace `window.open(mailtoLink)` with `POST /api/jobs/:id/send-email` API call; show loading spinner on Send button while in flight

- [ ] 7 Add new API functions to api.js
  - [ ] 7.1 Add `getLatestResume`, `sendApplicationEmail`, and `sendMessageWithAttachment` functions to `client/src/utils/api.js`

- [ ] 8 Add PDF attachment support to MessageInput
  - [ ] 8.1 Add hidden `<input type="file" accept=".pdf">` and paperclip button to `client/src/components/chat/MessageInput.jsx`
  - [ ] 8.2 On file selection, validate MIME type (`application/pdf`) and size (≤ 5 MB); display error or filename preview chip with dismiss button
  - [ ] 8.3 On submit with attachment, call `sendMessageWithAttachment`; clear attachment state after successful send

- [ ] 9 Update ChatInterface to render attachment links
  - [ ] 9.1 In the message render loop in `client/src/components/chat/ChatInterface.jsx`, render a downloadable `<a>` link when `msg.attachmentUrl` is present
  - [ ] 9.2 Pass `selectedUser._id` to `MessageInput` so it can call the correct API function

- [ ] 10 Update Message model and chatController for attachments
  - [ ] 10.1 Add optional `attachmentUrl: String` and `attachmentName: String` fields to `server/src/models/Message.js`
  - [ ] 10.2 Update `exports.sendMessage` in `server/src/controllers/chatController.js` to apply `upload.single('attachment')` middleware (optional), persist `attachmentUrl` and `attachmentName` when file is present, and return 400 on upload error without creating a Message

- [ ] 11 Write property-based and unit tests
  - [ ] 11.1 Property test P1 — Job model validates companyEmail (fast-check, ≥100 runs)
  - [ ] 11.2 Property test P3 — JobCard renders email iff companyEmail present (fast-check + Testing Library)
  - [ ] 11.3 Property test P4 — EmailGeneratorModal initialises companyEmail from job (fast-check + Testing Library)
  - [ ] 11.4 Property test P5 — send-email attachment presence matches resume existence (fast-check, mocked EmailService)
  - [ ] 11.5 Property test P6 — send-email response code reflects EmailService outcome (fast-check)
  - [ ] 11.6 Property test P9 — MessageInput rejects non-PDF files (fast-check)
  - [ ] 11.7 Property test P10 — MessageInput rejects PDFs > 5 MB (fast-check)
  - [ ] 11.8 Property test P12 — ChatController attachment fields match upload presence (fast-check)
  - [ ] 11.9 Property test P13 — ChatInterface renders download link iff attachmentUrl present (fast-check + Testing Library)
  - [ ] 11.10 Unit test — EmailService.sendApplicationEmail calls nodemailer with correct args (mocked transporter)
  - [ ] 11.11 Unit test — GET /api/resumes/latest returns latest resume or null
  - [ ] 11.12 Unit test — Job seeder inserts companyEmail for all 20 documents
