# Premier Care Healthcare Dashboard - API Documentation

Base URL: `http://localhost:5000/api`

## Authentication

All protected endpoints require: `Authorization: Bearer <accessToken>`

---

## 1. Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /auth/register | Register new user |
| POST | /auth/login | Login |
| POST | /auth/logout | Logout (requires auth) |
| POST | /auth/refresh-token | Get new access token |
| POST | /auth/forgot-password | Request password reset |
| POST | /auth/reset-password/:token | Reset password with token |
| POST | /auth/verify-email/:token | Verify email |
| GET | /auth/me | Get current user (requires auth) |

### Register Request Body
```json
{
  "email": "user@example.com",
  "password": "SecurePass123",
  "firstName": "John",
  "lastName": "Doe",
  "role": "PATIENT",
  "phone": "+234...",
  "hospital": "ObjectId (optional)",
  "department": "ObjectId (optional)"
}
```

### Login Request Body
```json
{
  "email": "user@example.com",
  "password": "password"
}
```

### Response (201 - Register / 200 - Login)
```json
{
  "success": true,
  "message": "Registration successful.",
  "data": {
    "user": { "_id", "email", "role", "firstName", "lastName", ... },
    "accessToken": "jwt...",
    "refreshToken": "jwt...",
    "expiresIn": "7d"
  }
}
```

---

## 2. Users

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /users | Admin | List users (query: role, hospital, search, page, limit) |
| GET | /users/role/:role | Staff+ | List users by role |
| GET | /users/:id | All | Get user by ID |
| POST | /users | Admin | Create user |
| PUT | /users/:id | Admin | Update user |
| DELETE | /users/:id | Admin | Deactivate user |
| PUT | /users/:id/profile-picture | User | Update profile picture |
| POST | /users/bulk-schedule-update | Admin | Bulk update schedules |

---

## 3. Hospitals

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /hospitals | All | List hospitals |
| GET | /hospitals/:id | All | Get hospital |
| GET | /hospitals/:id/stats | Admin | Hospital statistics |
| POST | /hospitals | Super Admin | Create hospital |
| PUT | /hospitals/:id | Admin | Update hospital |
| DELETE | /hospitals/:id | Super Admin | Deactivate hospital |
| POST | /hospitals/:id/assign-admin | Super Admin | Assign hospital admin |

---

## 4. Patients

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /patients | Staff | List patients |
| GET | /patients/:id | Staff/Patient | Get patient |
| POST | /patients | Staff | Create patient |
| PUT | /patients/:id | Staff | Update patient |
| DELETE | /patients/:id | Admin | Deactivate patient |
| GET | /patients/:id/medical-history | Staff | Get medical history |
| POST | /patients/:id/vital-signs | Doctor/Nurse | Add vital signs |
| POST | /patients/:id/documents | Staff | Upload document |
| GET | /patients/:id/family-doctor | Staff | Get family doctor |
| POST | /patients/:id/assign-family-doctor | Admin/Coordinator | Assign family doctor |

---

## 5. Appointments

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /appointments | All | List (query: status, doctorId, patientId, startDate, endDate) |
| GET | /appointments/doctor/:doctorId | All | Appointments by doctor |
| GET | /appointments/patient/:patientId | All | Appointments by patient |
| GET | /appointments/:id | All | Get appointment |
| POST | /appointments | All | Create appointment |
| PUT | /appointments/:id | All | Update appointment |
| DELETE | /appointments/:id | All | Cancel appointment |
| PUT | /appointments/:id/status | All | Update status |
| POST | /appointments/:id/reassign | Admin | Reassign doctor |
| POST | /appointments/:id/start-consultation | Doctor | Start consultation |

### Create Appointment Body
```json
{
  "patientId": "ObjectId (optional if patient)",
  "doctorId": "ObjectId",
  "hospitalId": "ObjectId (optional)",
  "appointmentDate": "2026-02-20",
  "appointmentTime": "10:00 AM",
  "duration": 30,
  "type": "consultation",
  "reason": "General checkup",
  "notes": "Optional"
}
```

---

## 6. Consultations

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| PUT | /consultations/:id | Doctor | Update consultation |
| POST | /consultations/:id/notes | Doctor | Add/update notes |

---

## 7. Prescriptions

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /prescriptions | Doctor/Patient | List prescriptions |
| GET | /prescriptions/patient/:patientId | Doctor | By patient |
| GET | /prescriptions/doctor/:doctorId | Doctor | By doctor |
| GET | /prescriptions/:id | All | Get prescription |
| GET | /prescriptions/:id/pdf | All | Get PDF |
| POST | /prescriptions | Doctor | Create prescription |
| PUT | /prescriptions/:id | Doctor | Update prescription |
| DELETE | /prescriptions/:id | Doctor | Delete (pending only) |
| PUT | /prescriptions/:id/dispense | Pharmacist | Mark dispensed |

---

## 8. Laboratory

- **Tests:** GET/POST /lab/tests, PUT/DELETE /lab/tests/:id
- **Requests:** GET /lab/requests, GET/POST /lab/requests, PUT /lab/requests/:id/status, POST /lab/requests/:id/collect-sample
- **Results:** POST /lab/results, PUT /lab/results/:id, GET /lab/results/:requestId, POST /lab/results/:id/approve, GET /lab/results/:id/pdf
- **Inventory:** GET/POST /lab/inventory, PUT /lab/inventory/:id

---

## 9. Pharmacy

- **Medications:** GET/POST /pharmacy/medications, PUT/DELETE /pharmacy/medications/:id, GET /pharmacy/medications/low-stock
- **Dispensing:** POST /pharmacy/dispense, GET /pharmacy/dispensing-history
- **Suppliers:** GET/POST /pharmacy/suppliers, PUT/DELETE /pharmacy/suppliers/:id
- **Orders:** GET /pharmacy/orders, POST /pharmacy/orders, PUT /pharmacy/orders/:id/status

---

## 10. Schedules

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /schedules | All | List (query: staffId, date) |
| GET | /schedules/staff/:staffId | All | Schedules by staff |
| GET | /schedules/available-slots | All | Available slots (query: doctorId, date) |
| POST | /schedules | Admin | Create schedule |
| PUT | /schedules/:id | Admin | Update schedule |
| DELETE | /schedules/:id | Admin | Delete schedule |
| POST | /schedules/bulk-update | Admin | Bulk update |

---

## 11. Payments (Paystack)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /payments/initialize | No | Initialize payment (body: amount, email, metadata) |
| GET | /payments/verify/:reference | No | Verify payment |
| POST | /payments/webhook | No | Paystack webhook (raw body) |
| GET | /payments/history | Yes | Payment history |
| GET | /payments/patient/:patientId | Yes | Payments by patient |

---

## 12. Video Calls

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /video-calls | All | Create call (body: appointmentId) |
| GET | /video-calls/:id | All | Get call |
| PUT | /video-calls/:id/end | All | End call |
| GET | /video-calls/appointment/:appointmentId | All | Get call by appointment |

### WebSocket (Socket.io) - Video Call Namespace: `/video-call`

**Client → Server**
- `join-call` { callId, userId, userRole }
- `offer` { callId, offer }
- `answer` { callId, answer }
- `ice-candidate` { callId, candidate }
- `leave-call` { callId, userId }

**Server → Client**
- `user-joined` { userId, userRole }
- `offer` { userId, offer }
- `answer` { userId, answer }
- `ice-candidate` { userId, candidate }
- `user-left` { userId }
- `call-ended` { callId }

---

## 13. Health Connect (Insurance)

- **Plans:** GET/POST /health-connect/plans, PUT /health-connect/plans/:id
- **Members:** GET /health-connect/members, POST /health-connect/members, GET /health-connect/members/:id
- **Claims:** GET/POST /health-connect/claims, PUT /health-connect/claims/:id/process, :id/approve, :id/reject
- **Verification:** POST /health-connect/verify-coverage (body: memberId)

---

## 14. Wellness

- **Programs:** GET/POST /wellness/programs, PUT /wellness/programs/:id
- **Participants:** POST /wellness/programs/:id/enroll, GET /wellness/programs/:id/participants
- **Activities:** POST /wellness/activities, PUT /wellness/activities/:id/complete
- **Rewards:** GET/POST /wellness/rewards, POST /wellness/rewards/:id/claim
- **Resources:** GET/POST /wellness/resources

---

## 15. Messages

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /messages | Yes | List user's messages |
| GET | /messages/conversation/:userId | Yes | Conversation with user |
| POST | /messages | Yes | Send message (body: recipientId, content) |
| PUT | /messages/:id/read | Yes | Mark as read |

### WebSocket - Chat Namespace: `/chat`
- `send-message` { recipientId, message }
- `new-message` { senderId, senderName, message }
- `message-read` { messageId }

---

## 16. Notifications

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /notifications | Yes | List (query: unreadOnly=true) |
| PUT | /notifications/:id/read | Yes | Mark as read |
| PUT | /notifications/read-all | Yes | Mark all read |
| POST | /notifications/preferences | Yes | Update preferences |

---

## 17. Tasks (Care Coordinator)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /tasks | Yes | List tasks (query: status, assignedTo, assignedBy, priority, hospital, page, limit) |
| GET | /tasks/my-tasks | Yes | Tasks assigned to current user |
| GET | /tasks/:id | Yes | Get task by ID |
| POST | /tasks | Admin/Coordinator | Create task (body: title, assignedTo, description, dueDate, priority, relatedPatient, relatedAppointment) |
| PUT | /tasks/:id | Yes | Update task |
| DELETE | /tasks/:id | Admin/Coordinator | Delete task |

---

## 18. Analytics (Super Admin / Hospital Admin)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /analytics/overview | Admin | Overview stats (hospitals, staff, patients, appointments, revenue, claims) |
| GET | /analytics/appointments-over-time | Admin | Chart data (query: startDate, endDate, hospitalId, groupBy=day\|week\|month) |
| GET | /analytics/revenue-over-time | Admin | Revenue chart (query: startDate, endDate, groupBy=month) |
| GET | /analytics/staff-by-role | Admin | Staff distribution by role |
| GET | /analytics/appointments-by-status | Admin | Appointment counts by status |

---

## 19. Audit & Compliance

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /audit-logs | Admin | List audit logs (query: user, resource, resourceId, action, startDate, endDate, page, limit) |
| GET | /audit-logs/compliance-summary | Admin | Compliance summary (counts by action/resource, query: startDate, endDate) |
| POST | /audit-logs | Admin | Create audit log (body: action, resource, resourceId, details) |

---

## 20. Financial Reports

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /financial/summary | Admin | Financial summary (revenue, payment count, claims; query: startDate, endDate) |
| GET | /financial/revenue-by-type | Admin | Revenue by type (consultation, prescription, lab, pharmacy; query: startDate, endDate) |
| GET | /financial/transactions | Admin | Transaction report (query: startDate, endDate, status, page, limit) |

---

## 21. Dashboard Stats (per role)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /dashboard/stats | Yes | Role-based dashboard counts (e.g. doctor: my appointments today, care coordinator: my tasks, etc.) |

---

## Error Response Format

```json
{
  "success": false,
  "message": "Error description",
  "errors": [{ "field": "email", "message": "Invalid email" }]
}
```

## Success Response Format

```json
{
  "success": true,
  "message": "Optional message",
  "data": { ... }
}
```

## Roles

- SUPER_ADMIN
- HOSPITAL_ADMIN
- DOCTOR
- NURSE
- LAB_TECHNICIAN
- PHARMACIST
- CARE_COORDINATOR
- PATIENT
