import AdminAuditLogsPage from "./pages/admin/AdminAuditLogsPage";
import AdminSettingsPage from "./pages/admin/AdminSettingsPage";
import AdminReportsPage from "./pages/admin/AdminReportsPage";
import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import RoleSelectionPage from "./pages/RoleSelectionPage";
import AdminLayout from "./layouts/AdminLayout";
import AdvisorLayout from "./layouts/AdvisorLayout";
import SponsorLayout from "./layouts/SponsorLayout";
import StudentLayout from "./layouts/StudentLayout";
import AppointmentsPage from "./pages/student/AppointmentsPage";
import CalendarPage from "./pages/student/CalendarPage";
import LoginPage from "./pages/student/LoginPage";
import MessagesPage from "./pages/student/MessagesPage";
import QuizAssessmentPage from "./pages/student/QuizAssessmentPage";
import PathwayQuizPage from "./pages/student/PathwayQuizPage";
import ProfilePage from "./pages/student/ProfilePage";
import RegisterPage from "./pages/student/RegisterPage";
import ScholarshipsPage from "./pages/student/ScholarshipsPage";
import SettingsPage from "./pages/student/SettingsPage";
import StudentDashboard from "./pages/student/StudentDashboard";
import AcademicPathwaysPage from "./pages/student/AcademicPathwaysPage";
import AdminApplicationsPage from "./pages/admin/AdminApplicationsPage";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminPathwaysPage from "./pages/admin/AdminPathwaysPage";
import AdminScholarshipsPage from "./pages/admin/AdminScholarshipsPage";
import AdminUsersPage from "./pages/admin/AdminUsersPage";
import AdvisorAppointmentsPage from "./pages/advisor/AdvisorAppointmentsPage";
import AdvisorDashboard from "./pages/advisor/AdvisorDashboard";
import AdvisorFeedbackPage from "./pages/advisor/AdvisorFeedbackPage";
import AdvisorMessagesPage from "./pages/advisor/AdvisorMessagesPage";
import AdvisorPathwayQuizzesPage from "./pages/advisor/AdvisorPathwayQuizzesPage";
import AdvisorProfilePage from "./pages/advisor/AdvisorProfilePage";
import AdvisorSchedulePage from "./pages/advisor/AdvisorSchedulePage";
import AdvisorSettingsPage from "./pages/advisor/AdvisorSettingsPage";
import AdvisorStudentsPage from "./pages/advisor/AdvisorStudentsPage";
import SponsorAddScholarshipPage from "./pages/sponsor/SponsorAddScholarshipPage";
import SponsorApplicationsPage from "./pages/sponsor/SponsorApplicationsPage";
import SponsorDashboard from "./pages/sponsor/SponsorDashboard";
import SponsorAppealsPage from "./pages/sponsor/SponsorAppealsPage";
import SponsorMessagesPage from "./pages/sponsor/SponsorMessagesPage";
import SponsorScholarshipsPage from "./pages/sponsor/SponsorScholarshipsPage";
import SponsorSettingsPage from "./pages/sponsor/SponsorSettingsPage";
import SponsorStatisticsPage from "./pages/sponsor/SponsorStatisticsPage";

function App() {
  return (
    <Routes>
      <Route path="/choose-role" element={<RoleSelectionPage />} />
      <Route path="/login" element={<LoginPage key="student" />} />
      <Route path="/sponsor-login" element={<LoginPage key="sponsor" audience="sponsor" />} />
      <Route path="/staff-login" element={<LoginPage key="staff" audience="staff" />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<StudentLayout />}>
          <Route path="/dashboard" element={<StudentDashboard />} />
          <Route path="/scholarships" element={<ScholarshipsPage />} />
          <Route path="/pathway-quiz" element={<PathwayQuizPage />} />
          <Route path="/pathway-quiz/career-assessment" element={<QuizAssessmentPage />} />
          <Route path="/pathway-quiz/advisor/:quizId" element={<QuizAssessmentPage />} />
          <Route path="/academic-pathways" element={<AcademicPathwaysPage />} />
          <Route path="/appointments/book/:advisorId" element={<AppointmentsPage key="booking" bookingPage />} />
          <Route path="/appointments" element={<AppointmentsPage key="appointments" />} />
          <Route path="/calendar" element={<CalendarPage />} />
          <Route path="/reminders" element={<Navigate to="/calendar?section=reminders" replace />} />
          <Route path="/messages" element={<MessagesPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
        <Route element={<AdvisorLayout />}>
          <Route path="/advisor/dashboard" element={<AdvisorDashboard />} />
          <Route path="/advisor/profile" element={<AdvisorProfilePage />} />
          <Route path="/advisor/schedule" element={<AdvisorSchedulePage />} />
          <Route path="/advisor/appointments" element={<AdvisorAppointmentsPage />} />
          <Route path="/advisor/students" element={<AdvisorStudentsPage />} />
          <Route path="/advisor/pathway-quizzes" element={<AdvisorPathwayQuizzesPage />} />
          <Route path="/advisor/feedback" element={<AdvisorFeedbackPage />} />
          <Route path="/advisor/messages" element={<AdvisorMessagesPage />} />
          <Route path="/advisor/settings" element={<AdvisorSettingsPage />} />
        </Route>
        <Route element={<SponsorLayout />}>
          <Route path="/sponsor/dashboard" element={<SponsorDashboard />} />
          <Route path="/sponsor/scholarships" element={<SponsorScholarshipsPage />} />
          <Route path="/sponsor/add-scholarship" element={<SponsorAddScholarshipPage />} />
          <Route path="/sponsor/applications" element={<SponsorApplicationsPage />} />
          <Route path="/sponsor/statistics" element={<SponsorStatisticsPage />} />
          <Route path="/sponsor/subscriptions" element={<Navigate to="/sponsor/dashboard" replace />} />
          <Route path="/sponsor/appeals" element={<SponsorAppealsPage />} />
          <Route path="/sponsor/messages" element={<SponsorMessagesPage />} />
          <Route path="/sponsor/settings" element={<SponsorSettingsPage />} />
        </Route>
        <Route element={<AdminLayout />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/users" element={<AdminUsersPage />} />
          <Route path="/admin/scholarships" element={<AdminScholarshipsPage />} />
          <Route path="/admin/applications" element={<AdminApplicationsPage />} />
          <Route path="/admin/pathways" element={<AdminPathwaysPage />} />
          <Route path="/admin/subscriptions" element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="/admin/reports" element={<AdminReportsPage />} />
          <Route path="/admin/settings" element={<AdminSettingsPage />} />
          <Route path="/admin/audit-logs" element={<AdminAuditLogsPage />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default App;
