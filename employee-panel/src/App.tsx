import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import EmployeeLayout from './layouts/EmployeeLayout';
import Dashboard from './pages/Dashboard';
import LoginPage from './pages/LoginPage';
import ApplyLeavePage from './pages/ApplyLeavePage';
import AccountPage from './pages/AccountPage';
import MyProfile from './pages/MyProfile';
import EditProfile from './pages/EditProfile';
import MyAttendance from './pages/MyAttendance';
import MyLeaves from './pages/MyLeaves';
import HolidayCalendar from './pages/HolidayCalendar';
import MyTasks from './pages/MyTasks';
import MyProjects from './pages/MyProjects';
import MyTimesheet from './pages/MyTimesheet';
import MyPerformance from './pages/MyPerformance';
import MyTraining from './pages/MyTraining';
import MySalary from './pages/MySalary';
import MyPayslips from './pages/MyPayslips';
import MyExpenses from './pages/MyExpenses';
import MyDocuments from './pages/MyDocuments';
import MyAssets from './pages/MyAssets';
import Announcements from './pages/Announcements';
import Meetings from './pages/Meetings';
import HelpdeskTickets from './pages/HelpdeskTickets';
import TravelRequests from './pages/TravelRequests';
import MyResignation from './pages/MyResignation';
import Notifications from './pages/Notifications';

export default function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<EmployeeLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/profile" element={<MyProfile />} />
          <Route path="/edit-profile" element={<EditProfile />} />
          <Route path="/attendance" element={<MyAttendance />} />
          <Route path="/apply-leave" element={<ApplyLeavePage />} />
          <Route path="/my-leaves" element={<MyLeaves />} />
          <Route path="/holidays" element={<HolidayCalendar />} />
          <Route path="/tasks" element={<MyTasks />} />
          <Route path="/projects" element={<MyProjects />} />
          <Route path="/timesheet" element={<MyTimesheet />} />
          <Route path="/performance" element={<MyPerformance />} />
          <Route path="/training" element={<MyTraining />} />
          <Route path="/salary" element={<MySalary />} />
          <Route path="/payslips" element={<MyPayslips />} />
          <Route path="/expenses" element={<MyExpenses />} />
          <Route path="/documents" element={<MyDocuments />} />
          <Route path="/assets" element={<MyAssets />} />
          <Route path="/announcements" element={<Announcements />} />
          <Route path="/meetings" element={<Meetings />} />
          <Route path="/helpdesk" element={<HelpdeskTickets />} />
          <Route path="/travel" element={<TravelRequests />} />
          <Route path="/resignation" element={<MyResignation />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/account" element={<AccountPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
