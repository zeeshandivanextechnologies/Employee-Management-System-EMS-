import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import ManagerLayout from './layouts/ManagerLayout';
import Dashboard from './pages/Dashboard';
import LoginPage from './pages/LoginPage';
import AccountPage from './pages/AccountPage';
import LeaveApprovalsPage from './pages/LeaveApprovalsPage';
import TimesheetApprovals from './pages/TimesheetApprovals';
import TimesheetApprovalsPage from './pages/TimesheetApprovalsPage';
import AssignTaskPage from './pages/AssignTaskPage';
import MyTeam from './pages/MyTeam';
import AddSquadPage from './pages/AddSquadPage';
import TeamMembers from './pages/TeamMembers';
import AddMemberPage from './pages/AddMemberPage';
import TeamAttendance from './pages/TeamAttendance';
import RequestCorrectionPage from './pages/RequestCorrectionPage';
import TeamLeaveRequests from './pages/TeamLeaveRequests';
import LogLeavePage from './pages/LogLeavePage';
import MyProjects from './pages/MyProjects';
import ProjectDetails from './pages/ProjectDetails';
import AddMilestonePage from './pages/AddMilestonePage';
import TaskManagement from './pages/TaskManagement';
import TaskFormPage from './pages/TaskFormPage';
import TaskReviews from './pages/TaskReviews';
import PerformanceReviews from './pages/PerformanceReviews';
import TeamReports from './pages/TeamReports';
import Meetings from './pages/Meetings';
import ScheduleMeetingPage from './pages/ScheduleMeetingPage';
import TeamAnnouncements from './pages/TeamAnnouncements';
import PostAnnouncementPage from './pages/PostAnnouncementPage';

export default function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<ManagerLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/my-team" element={<MyTeam />} />
          <Route path="/my-team/add-squad" element={<AddSquadPage />} />
          <Route path="/my-team/edit-squad/:id" element={<AddSquadPage />} />
          <Route path="/team-members" element={<TeamMembers />} />
          <Route path="/team-members/add" element={<AddMemberPage />} />
          <Route path="/team-attendance" element={<TeamAttendance />} />
          <Route path="/team-attendance/request-correction" element={<RequestCorrectionPage />} />
          <Route path="/team-leaves" element={<TeamLeaveRequests />} />
          <Route path="/team-leaves/log" element={<LogLeavePage />} />
          <Route path="/leave-approvals" element={<LeaveApprovalsPage />} />
          <Route path="/projects" element={<MyProjects />} />
          <Route path="/project-details" element={<ProjectDetails />} />
          <Route path="/project-details/add-milestone" element={<AddMilestonePage />} />
          <Route path="/tasks" element={<TaskManagement />} />
          <Route path="/tasks/create" element={<TaskFormPage />} />
          <Route path="/tasks/edit/:id" element={<TaskFormPage />} />
          <Route path="/assign-tasks" element={<AssignTaskPage />} />
          <Route path="/task-reviews" element={<TaskReviews />} />
          <Route path="/timesheet-approvals" element={<TimesheetApprovals />} />
          <Route path="/timesheet-approvals-cards" element={<TimesheetApprovalsPage />} />
          <Route path="/performance-reviews" element={<PerformanceReviews />} />
          <Route path="/team-reports" element={<TeamReports />} />
          <Route path="/meetings" element={<Meetings />} />
          <Route path="/meetings/schedule" element={<ScheduleMeetingPage />} />
          <Route path="/meetings/edit/:id" element={<ScheduleMeetingPage />} />
          <Route path="/announcements" element={<TeamAnnouncements />} />
          <Route path="/announcements/create" element={<PostAnnouncementPage />} />
          <Route path="/announcements/edit/:id" element={<PostAnnouncementPage />} />
          <Route path="/account" element={<AccountPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
