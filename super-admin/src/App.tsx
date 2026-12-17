import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import SuperAdminLayout from './layouts/SuperAdminLayout';
import Dashboard from './pages/Dashboard';
import LoginPage from './pages/LoginPage';
import AccountPage from './pages/AccountPage';
import CompanyProfile from './pages/CompanyProfile';
import BranchManagement from './pages/BranchManagement';
import DepartmentManagement from './pages/DepartmentManagement';
import DesignationManagement from './pages/DesignationManagement';
import EmployeeManagement from './pages/EmployeeManagement';
import EmployeeDetails from './pages/EmployeeDetails';
import Recruitment from './pages/Recruitment';
import CandidateManagement from './pages/CandidateManagement';
import InterviewManagement from './pages/InterviewManagement';
import Onboarding from './pages/Onboarding';
import Attendance from './pages/Attendance';
import LeaveManagement from './pages/LeaveManagement';
import HolidayManagement from './pages/HolidayManagement';
import ShiftManagement from './pages/ShiftManagement';
import Payroll from './pages/Payroll';
import ExpenseManagement from './pages/ExpenseManagement';
import ProjectManagement from './pages/ProjectManagement';
import TaskManagement from './pages/TaskManagement';
import Timesheet from './pages/Timesheet';
import Performance from './pages/Performance';
import Appraisal from './pages/Appraisal';
import Training from './pages/Training';
import Assets from './pages/Assets';
import Documents from './pages/Documents';
import Announcements from './pages/Announcements';
import Meetings from './pages/Meetings';
import Helpdesk from './pages/Helpdesk';
import TravelManagement from './pages/TravelManagement';
import DisciplinaryManagement from './pages/DisciplinaryManagement';
import ExitManagement from './pages/ExitManagement';
import Reports from './pages/Reports';
import RolesPermissions from './pages/RolesPermissions';
import RoleFormPage from './pages/RoleFormPage';
import JobFormPage from './pages/JobFormPage';
import SystemSettings from './pages/SystemSettings';
import AuditLogs from './pages/AuditLogs';


export default function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<SuperAdminLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/company" element={<CompanyProfile />} />
          <Route path="/branches" element={<BranchManagement />} />
          <Route path="/departments" element={<DepartmentManagement />} />
          <Route path="/designations" element={<DesignationManagement />} />
          <Route path="/employees" element={<EmployeeManagement />} />
          <Route path="/employee-details" element={<EmployeeDetails />} />
          <Route path="/recruitment" element={<Recruitment />} />
          <Route path="/recruitment/create" element={<JobFormPage />} />
          <Route path="/recruitment/edit/:id" element={<JobFormPage />} />
          <Route path="/candidates" element={<CandidateManagement />} />
          <Route path="/interviews" element={<InterviewManagement />} />
          <Route path="/onboarding" element={<Onboarding />} />
          <Route path="/attendance" element={<Attendance />} />
          <Route path="/leaves" element={<LeaveManagement />} />
          <Route path="/holidays" element={<HolidayManagement />} />
          <Route path="/shifts" element={<ShiftManagement />} />
          <Route path="/payroll" element={<Payroll />} />
          <Route path="/expenses" element={<ExpenseManagement />} />
          <Route path="/projects" element={<ProjectManagement />} />
          <Route path="/tasks" element={<TaskManagement />} />
          <Route path="/timesheet" element={<Timesheet />} />
          <Route path="/performance" element={<Performance />} />
          <Route path="/appraisal" element={<Appraisal />} />
          <Route path="/training" element={<Training />} />
          <Route path="/assets" element={<Assets />} />
          <Route path="/documents" element={<Documents />} />
          <Route path="/announcements" element={<Announcements />} />
          <Route path="/meetings" element={<Meetings />} />
          <Route path="/helpdesk" element={<Helpdesk />} />
          <Route path="/travel" element={<TravelManagement />} />
          <Route path="/disciplinary" element={<DisciplinaryManagement />} />
          <Route path="/exit" element={<ExitManagement />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/roles" element={<RolesPermissions />} />
          <Route path="/roles/create" element={<RoleFormPage />} />
          <Route path="/roles/edit/:id" element={<RoleFormPage />} />
          <Route path="/app-onboarding" element={<SystemSettings />} />
          <Route path="/settings" element={<Navigate to="/app-onboarding" replace />} />
          <Route path="/audit-logs" element={<AuditLogs />} />
          <Route path="/account" element={<AccountPage />} />
          <Route path="/training" element={<Training />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
