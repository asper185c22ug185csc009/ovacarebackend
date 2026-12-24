import React, { Suspense, lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { AppLayout } from './layouts/AppLayout';
import { ProtectedRoute } from './routes/ProtectedRoute';

// Public / Auth routes (lazy loaded for optimal initial bundle)
const LandingPage = lazy(() => import('./pages/LandingPage').then((m) => ({ default: m.LandingPage })));
const LoginPage = lazy(() => import('./pages/auth/LoginPage').then((m) => ({ default: m.LoginPage })));
const SignUpPage = lazy(() => import('./pages/auth/SignUpPage').then((m) => ({ default: m.SignUpPage })));
const ForgotPasswordPage = lazy(() =>
  import('./pages/auth/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage }))
);

// Patient routes
const PatientDashboardPage = lazy(() =>
  import('./pages/patient/PatientDashboardPage').then((m) => ({ default: m.PatientDashboardPage }))
);
const PatientDetailsPage = lazy(() =>
  import('./pages/patient/PatientDetailsPage').then((m) => ({ default: m.PatientDetailsPage }))
);
const AssessmentPage = lazy(() =>
  import('./pages/patient/AssessmentPage').then((m) => ({ default: m.AssessmentPage }))
);
const ProgressPage = lazy(() =>
  import('./pages/patient/ProgressPage').then((m) => ({ default: m.ProgressPage }))
);
const RecordProgressPage = lazy(() =>
  import('./pages/patient/RecordProgressPage').then((m) => ({ default: m.RecordProgressPage }))
);
const MenstrualCalendarPage = lazy(() =>
  import('./pages/patient/MenstrualCalendarPage').then((m) => ({ default: m.MenstrualCalendarPage }))
);
const ExerciseVideosPage = lazy(() =>
  import('./pages/patient/ExerciseVideosPage').then((m) => ({ default: m.ExerciseVideosPage }))
);
const AwarenessPage = lazy(() =>
  import('./pages/patient/AwarenessPage').then((m) => ({ default: m.AwarenessPage }))
);
const ArticleDetailPage = lazy(() =>
  import('./pages/patient/ArticleDetailPage').then((m) => ({ default: m.ArticleDetailPage }))
);
const UploadReportPage = lazy(() =>
  import('./pages/patient/UploadReportPage').then((m) => ({ default: m.UploadReportPage }))
);
const FixAppointmentPage = lazy(() =>
  import('./pages/patient/FixAppointmentPage').then((m) => ({ default: m.FixAppointmentPage }))
);
const AIMealsPage = lazy(() =>
  import('./pages/patient/AIMealsPage').then((m) => ({ default: m.AIMealsPage }))
);
const ProfilePage = lazy(() =>
  import('./pages/patient/ProfilePage').then((m) => ({ default: m.ProfilePage }))
);
const EditProfilePage = lazy(() =>
  import('./pages/patient/EditProfilePage').then((m) => ({ default: m.EditProfilePage }))
);

// Doctor routes
const DoctorDashboardPage = lazy(() =>
  import('./pages/doctor/DoctorDashboardPage').then((m) => ({ default: m.DoctorDashboardPage }))
);
const DoctorPatientsPage = lazy(() =>
  import('./pages/doctor/DoctorPatientsPage').then((m) => ({ default: m.DoctorPatientsPage }))
);
const DoctorPatientHubPage = lazy(() =>
  import('./pages/doctor/DoctorPatientHubPage').then((m) => ({ default: m.DoctorPatientHubPage }))
);
const DoctorPatientReportsPage = lazy(() =>
  import('./pages/doctor/DoctorPatientReportsPage').then((m) => ({ default: m.DoctorPatientReportsPage }))
);
const DoctorPatientProgressPage = lazy(() =>
  import('./pages/doctor/DoctorPatientProgressPage').then((m) => ({ default: m.DoctorPatientProgressPage }))
);
const DoctorPatientCalendarPage = lazy(() =>
  import('./pages/doctor/DoctorPatientCalendarPage').then((m) => ({ default: m.DoctorPatientCalendarPage }))
);
const DoctorAppointmentsPage = lazy(() =>
  import('./pages/doctor/DoctorAppointmentsPage').then((m) => ({ default: m.DoctorAppointmentsPage }))
);
const DoctorUploadVideoPage = lazy(() =>
  import('./pages/doctor/DoctorUploadVideoPage').then((m) => ({ default: m.DoctorUploadVideoPage }))
);

const PageFallback: React.FC = () => (
  <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-[#7D52D9]">
    <Loader2 className="h-8 w-8 animate-spin" />
    <p className="text-sm font-medium text-slate-500">Loading OvaCare...</p>
  </div>
);

export const App: React.FC = () => {
  return (
    <Suspense fallback={<PageFallback />}>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignUpPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />

        {/* Patient Portal */}
        <Route element={<ProtectedRoute allowedRole="Patient" />}>
          <Route path="/patient" element={<AppLayout />}>
            <Route index element={<PatientDashboardPage />} />
            <Route path="details" element={<PatientDetailsPage />} />
            <Route path="assessment" element={<AssessmentPage />} />
            <Route path="progress" element={<ProgressPage />} />
            <Route path="progress/record" element={<RecordProgressPage />} />
            <Route path="calendar" element={<MenstrualCalendarPage />} />
            <Route path="videos" element={<ExerciseVideosPage />} />
            <Route path="awareness" element={<AwarenessPage />} />
            <Route path="awareness/:articleId" element={<ArticleDetailPage />} />
            <Route path="upload-report" element={<UploadReportPage />} />
            <Route path="appointments" element={<FixAppointmentPage />} />
            <Route path="ai-meals" element={<AIMealsPage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="profile/edit" element={<EditProfilePage />} />
          </Route>
        </Route>

        {/* Doctor Portal */}
        <Route element={<ProtectedRoute allowedRole="Doctor" />}>
          <Route path="/doctor" element={<AppLayout />}>
            <Route index element={<DoctorDashboardPage />} />
            <Route path="patients" element={<DoctorPatientsPage />} />
            <Route path="patients/:patientId" element={<DoctorPatientHubPage />} />
            <Route path="patients/:patientId/reports" element={<DoctorPatientReportsPage />} />
            <Route path="patients/:patientId/progress" element={<DoctorPatientProgressPage />} />
            <Route path="patients/:patientId/calendar" element={<DoctorPatientCalendarPage />} />
            <Route path="appointments" element={<DoctorAppointmentsPage />} />
            <Route path="videos" element={<DoctorUploadVideoPage />} />
          </Route>
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
};

export default App;
