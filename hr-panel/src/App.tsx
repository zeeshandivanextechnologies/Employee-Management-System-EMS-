import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import HRLayout from './layouts/HRLayout';
import Dashboard from './pages/Dashboard';
import LoginPage from './pages/LoginPage';
import AccountPage from './pages/AccountPage';
import AddEmployeePage from './pages/AddEmployeePage';
import EmployeeList from './pages/EmployeeList';
import EmployeeProfile from './pages/EmployeeProfile';
import Recruitment from './pages/Recruitment';
import CreateJobOpeningPage from './pages/CreateJobOpeningPage';
import Candidates from './pages/Candidates';
import AddCandidatePage from './pages/AddCandidatePage';
import Interviews from './pages/Interviews';
import ScheduleInterviewPage from './pages/ScheduleInterviewPage';
import Onboarding from './pages/Onboarding';
import StartOnboardingPage from './pages/StartOnboardingPage';
import EmployeeDocuments from './pages/EmployeeDocuments';
import UploadDocumentPage from './pages/UploadDocumentPage';
import Attendance from './pages/Attendance';
import MarkAttendancePage from './pages/MarkAttendancePage';
import AttendanceCorrections from './pages/AttendanceCorrections';
import AttendanceCorrectionFormPage from './pages/AttendanceCorrectionFormPage';
import LeaveRequests from './pages/LeaveRequests';
import ApproveLeavePage from './pages/ApproveLeavePage';
import LeavePolicies from './pages/LeavePolicies';
import AddLeavePolicyPage from './pages/AddLeavePolicyPage';
import ShiftManagement from './pages/ShiftManagement';
import CreateShiftPage from './pages/CreateShiftPage';
import HolidayCalendar from './pages/HolidayCalendar';
import AddHolidayPage from './pages/AddHolidayPage';
import PayrollPreparation from './pages/PayrollPreparation';
import PerformanceReviews from './pages/PerformanceReviews';
import StartReviewCyclePage from './pages/StartReviewCyclePage';
import Appraisals from './pages/Appraisals';
import NewAppraisalPage from './pages/NewAppraisalPage';
import Training from './pages/Training';
import CreateTrainingPage from './pages/CreateTrainingPage';
import PostNoticePage from './pages/PostNoticePage';
import ProcessResignationPage from './pages/ProcessResignationPage';
import CompleteClearancePage from './pages/CompleteClearancePage';
import GenerateReportPage from './pages/GenerateReportPage';
import Tasks from './pages/Tasks';
import AssignTaskPage from './pages/AssignTaskPage';
import Projects from './pages/Projects';
import CreateProjectPage from './pages/CreateProjectPage';
import Salary from './pages/Salary';
import AddSalaryPage from './pages/AddSalaryPage';
import Announcements from './pages/Announcements';
import Meetings from './pages/Meetings';
import HelpdeskTickets from './pages/HelpdeskTickets';
import Assets from './pages/Assets';
import Expenses from './pages/Expenses';
import TravelRequests from './pages/TravelRequests';
import ResignationRequests from './pages/ResignationRequests';
import ExitManagement from './pages/ExitManagement';
import HRReports from './pages/HRReports';
import OrgChart from './pages/OrgChart';
import ErrorPage from './pages/ErrorPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<HRLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/employees" element={<EmployeeList />} />
          <Route path="/org-chart" element={<OrgChart />} />
          <Route path="/add-employee" element={<AddEmployeePage />} />
          <Route path="/employee-profile/:id" element={<EmployeeProfile />} />
          <Route path="/recruitment" element={<Recruitment />} />
          <Route path="/create-job" element={<CreateJobOpeningPage />} />
          <Route path="/candidates" element={<Candidates />} />
          <Route path="/add-candidate" element={<AddCandidatePage />} />
          <Route path="/interviews" element={<Interviews />} />
          <Route path="/schedule-interview" element={<ScheduleInterviewPage />} />
          <Route path="/onboarding" element={<Onboarding />} />
          <Route path="/start-onboarding" element={<StartOnboardingPage />} />
          <Route path="/documents" element={<EmployeeDocuments />} />
          <Route path="/upload-document" element={<UploadDocumentPage />} />
          <Route path="/attendance" element={<Attendance />} />
          <Route path="/mark-attendance" element={<MarkAttendancePage />} />
          <Route path="/attendance-corrections" element={<AttendanceCorrections />} />
          <Route path="/attendance-correction" element={<AttendanceCorrectionFormPage />} />
          <Route path="/leave-requests" element={<LeaveRequests />} />
          <Route path="/approve-leave" element={<ApproveLeavePage />} />
          <Route path="/leave-policies" element={<LeavePolicies />} />
          <Route path="/add-leave-policy" element={<AddLeavePolicyPage />} />
          <Route path="/shifts" element={<ShiftManagement />} />
          <Route path="/create-shift" element={<CreateShiftPage />} />
          <Route path="/holidays" element={<HolidayCalendar />} />
          <Route path="/add-holiday" element={<AddHolidayPage />} />
          <Route path="/payroll-prep" element={<PayrollPreparation />} />
          <Route path="/performance" element={<PerformanceReviews />} />
          <Route path="/start-review-cycle" element={<StartReviewCyclePage />} />
          <Route path="/appraisals" element={<Appraisals />} />
          <Route path="/new-appraisal" element={<NewAppraisalPage />} />
          <Route path="/training" element={<Training />} />
          <Route path="/create-training" element={<CreateTrainingPage />} />
          <Route path="/post-notice" element={<PostNoticePage />} />
          <Route path="/process-resignation" element={<ProcessResignationPage />} />
          <Route path="/complete-clearance" element={<CompleteClearancePage />} />
          <Route path="/generate-report" element={<GenerateReportPage />} />
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/assign-task" element={<AssignTaskPage />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/create-project" element={<CreateProjectPage />} />
          <Route path="/salary" element={<Salary />} />
          <Route path="/add-salary" element={<AddSalaryPage />} />
          <Route path="/announcements" element={<Announcements />} />
          <Route path="/meetings" element={<Meetings />} />
          <Route path="/helpdesk" element={<HelpdeskTickets />} />
          <Route path="/assets" element={<Assets />} />
          <Route path="/expenses" element={<Expenses />} />
          <Route path="/travel" element={<TravelRequests />} />
          <Route path="/resignations" element={<ResignationRequests />} />
          <Route path="/exit-management" element={<ExitManagement />} />
          <Route path="/reports" element={<HRReports />} />
          <Route path="/account" element={<AccountPage />} />
        </Route>
        <Route path="*" element={<ErrorPage />} />
      </Routes>
    </BrowserRouter>
  );
}
