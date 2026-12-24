# OvaCare Web Application

A responsive **React + Vite + TypeScript + Tailwind CSS** web application built to match the exact lavender-and-purple design theme, branding, roles, and features of the **OvaCare Swift iOS app**, connected directly to the **existing PHP REST API backend** and **shared MySQL database (`ovacare`)**.

> **Zero modifications** were made to the existing Swift iOS app (`ovacare`), the PHP backend (`ovacare_api`), or the MySQL database schema.

---

## Technology Stack

- **Frontend:** React 19, Vite 6, TypeScript 5.7
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`) with exact OvaCare SwiftUI lavender/purple color tokens
- **Routing:** React Router DOM v7 with role-based protected routes & lazy-loaded code splitting
- **HTTP Client:** Axios (with `withCredentials: true` for PHP `$_SESSION` cookies)
- **Icons:** Lucide React
- **Charts:** Recharts (responsive Weight Progress line chart)
- **Backend (Existing, Unchanged):** PHP 8.x REST APIs (`ovacare_api`)
- **Database (Existing, Unchanged):** MySQL / MariaDB (`ovacare`)

---

## System Architecture

```text
Existing OvaCare iOS App (SwiftUI) ──┐
                                      ├──▶ Existing PHP REST APIs (ovacare_api) ──▶ Shared MySQL Database (ovacare)
New OvaCare Web App (React + Vite)  ──┘
```

In development, Vite proxies `/api/*` → `http://localhost/ovacare_api/*` so PHP session cookies (`login.php` → `patient_details.php`) and CORS work cleanly on the same origin without editing any PHP files.

---

## Folder Structure

```text
ovacare-web/
├── public/
│   └── ovarylogo.png               # Copied from iOS Assets.xcassets
├── src/
│   ├── components/
│   │   ├── ui/                     # Button, Card, Input, Badge, Dialog, Skeleton, EmptyState, GradientHeader
│   │   ├── NotificationsDrawer.tsx # Shared Patient & Doctor notifications panel
│   │   └── RoleToggle.tsx          # Patient / Doctor segmented toggle
│   ├── data/
│   │   ├── articles.ts             # 5 PCOS awareness articles from Awareness.swift / Allarticles.swift
│   │   └── constants.ts            # Time slots, blood types, PCOS questions, DB doctor mappings
│   ├── hooks/
│   │   └── useDebounce.ts          # Debounced search hook
│   ├── layouts/
│   │   └── AppLayout.tsx           # Desktop sidebar + top bar + mobile bottom TabBar
│   ├── pages/
│   │   ├── LandingPage.tsx         # Splash / Get Started hero
│   │   ├── auth/                   # LoginPage, SignUpPage, ForgotPasswordPage
│   │   ├── patient/                # Dashboard, Details, Assessment, Progress, RecordProgress,
│   │   │                           # MenstrualCalendar, ExerciseVideos, Awareness, ArticleDetail,
│   │   │                           # UploadReport, FixAppointment, AIMeals, Profile, EditProfile
│   │   └── doctor/                 # Dashboard, Patients, PatientHub, PatientReports,
│   │                               # PatientProgress, PatientCalendar, Appointments, UploadVideo
│   ├── routes/
│   │   └── ProtectedRoute.tsx      # Role-based route guard
│   ├── services/
│   │   ├── apiClient.ts            # Centralized Axios client + FormData / URL-encoded helpers
│   │   ├── authService.ts          # login, signup, reset_password, delete_patient_account
│   │   ├── patientService.ts       # All patient API calls
│   │   ├── doctorService.ts        # All doctor API calls
│   │   ├── notificationService.ts  # get_notification, make_notification
│   │   └── aiMealService.ts        # Backend-proxied AI meal chat (no exposed API keys)
│   ├── store/
│   │   ├── AuthContext.tsx         # Persistent auth session state
│   │   └── ToastContext.tsx        # Toast notifications
│   ├── types/index.ts              # Complete TypeScript API & UI interfaces
│   └── utils/helpers.ts            # Media URL rewriting, BMI calc, date/size formatters
├── .env / .env.example
├── vite.config.ts                  # Dev proxy (/api -> /ovacare_api)
└── package.json
```

---

## iOS App vs. Web Feature Parity

| Feature | Swift iOS App | React Web App | Existing PHP Endpoint |
| :--- | :--- | :--- | :--- |
| Splash / Get Started | `GetStart.swift` | `/` | — |
| Role-based Login (Patient / Doctor) | `Login.swift` | `/login` | `login.php` |
| Account Registration | `SignUpView.swift` | `/signup` | `signup.php` |
| Password Reset | `ForgotPage.swift` | `/forgot-password` | `reset_password.php` |
| Patient Dashboard & Quick Actions | `PatientDashBoard.swift` | `/patient` | `get_progress.php` |
| Patient Clinical Details + Auto BMI | `patientdetails.swift` | `/patient/details` | `patient_details.php` |
| 10-Question PCOS Assessment | `Question1.swift` / `Category.swift` | `/patient/assessment` | `submit_pcos_assessment.php` |
| Daily Movement Progress + Weight Chart | `Progress.swift` | `/patient/progress` | `get_progress.php` |
| Record Daily Progress Entry | `RecordProgress.swift` | `/patient/progress/record` | `submit_daily_progress.php` |
| Menstrual & Ovulation Calendar | `MenstrualCalendar.swift` | `/patient/calendar` | `submit_calendar.php`, `doctor_view_calendar.php` |
| Exercise Videos Library & Player | `Exercise.swift` | `/patient/videos` | `get_videos.php` |
| PCOS Awareness Articles (5) | `Awareness.swift` / `Allarticles.swift` | `/patient/awareness` | Static content matching iOS |
| Upload Medical Report (PDF/Img) | `UploadPage.swift` | `/patient/upload-report` | `upload_report.php` |
| Book Doctor Appointment | `FixAppointment.swift` | `/patient/appointments` | `appoinmentsubmit.php` |
| AI Meal Assistant Chat | `AIMeals.swift` | `/patient/ai-meals` | Optional `VITE_AI_PROXY_URL` (no client key) |
| Patient Profile View | `ProfileView.swift` | `/patient/profile` | `get_profile.php` |
| Edit Profile + Avatar Upload | `EditProfileView.swift` | `/patient/profile/edit` | `update_profile.php` |
| Delete Patient Account | TODO in iOS | `/patient/profile` dialog | `delete_patient_account.php` |
| Doctor Dashboard & Patients List | `DoctorDashBoard.swift` | `/doctor`, `/doctor/patients` | `get_doctorsidedetails.php`, `doctor_view_appointments.php` |
| Doctor Patient Hub | `PatientDetailsHubView.swift` | `/doctor/patients/:id` | — |
| Doctor View Patient Reports | `DoctorView.swift` | `/doctor/patients/:id/reports` | `doctor_view_reports.php` (uses logged-in doctor ID) |
| Doctor View Patient Progress | `DoctorView.swift` | `/doctor/patients/:id/progress` | `doctor_view_progress.php` |
| Doctor View Patient Calendar | `DoctorView.swift` | `/doctor/patients/:id/calendar` | `doctor_view_calendar.php` |
| Doctor Appointments (Accept/Reject + Tabs) | `ViewAppointment.swift` | `/doctor/appointments` | `doctor_view_appointments.php`, `update_appointment_status.php` |
| Doctor Upload Exercise Video | Backend endpoint only | `/doctor/videos` | `upload_video.php` |
| In-App Notifications Drawer | Sheet in iOS | Top-bar bell drawer | `get_notification.php`, `make_notification.php` |

---

## Database Tables Used (Shared MySQL `ovacare`)

- `users` (Patient & Doctor accounts, hashed passwords)
- `patient_details` (Clinical & body measurements, BMI, blood type)
- `pcos_assessments` (10-item answers JSON, counts, score %, category)
- `daily_progress` (steps, calories, sleep_hours, exercise_minutes)
- `menstrual_calendar` (period & ovulation date ranges)
- `appointments` (bookings & pending/accepted/rejected statuses)
- `notifications` (appointment request & status notifications)
- `reports` (uploaded PDF/image reports)
- `videos` (guided exercise video catalog)

---

## Setup & Running Locally (XAMPP)

### 1. Deploy the existing PHP backend & MySQL database
1. Copy `c:\Users\kutty\Downloads\ovacare_api 5\ovacare_api` into `C:\xampp\htdocs\ovacare_api`.
2. Start **Apache** and **MySQL** in the **XAMPP Control Panel**.
3. Open `http://localhost/phpmyadmin`, create a database named `ovacare`, and import your `ovacare.sql` dump.
4. Confirm `C:\xampp\htdocs\ovacare_api\config.php` matches your MySQL credentials (default: `localhost`, `root`, empty password, `ovacare`).

### 2. Configure & run the web app
```bash
cd ovacare-web
npm install
npm run dev
```
Open `http://localhost:5173`.

### 3. Environment variables (`.env`)
```env
VITE_API_BASE_URL=/api
VITE_BACKEND_ORIGIN=http://localhost
VITE_AI_PROXY_URL=
```

### 4. Production Build
```bash
npm run build
npm run preview
```

---

## Security & Known Limitations

1. **AI Meal Assistant API Key:** The original iOS file `Chatbot.swift` contained a hardcoded OpenRouter API key. For security, **that key was NOT copied into this web frontend**. Rotate that key in OpenRouter and implement a small server-side proxy endpoint (e.g., `ai_meal_chat.php`) that keeps the key on the server, then set `VITE_AI_PROXY_URL=/api/ai_meal_chat.php`.
2. **Doctors List Endpoint:** The existing PHP backend does not provide a `get_doctors.php` endpoint. Appointment booking defaults to the known Doctor rows from your SQL dump (`Dr. Madhumitha` ID `7`, `Dr. Charu` ID `15`, `Dr. Deva` ID `16`).
3. **CORS for Separate Production Domains:** In local dev, Vite's `/api` proxy avoids CORS and keeps PHP session cookies working. If deployed on a different domain than the PHP backend, configure `Access-Control-Allow-Origin` and `Access-Control-Allow-Credentials: true` on Apache/PHP.
4. **Cross-Platform Live Testing:** The production TypeScript + Vite build passes cleanly; live end-to-end API testing requires copying `ovacare_api` into `C:\xampp\htdocs\ovacare_api` and importing `ovacare.sql` into XAMPP MySQL.
