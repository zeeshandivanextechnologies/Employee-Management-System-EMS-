import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AccountsLayout from './layouts/AccountsLayout';
import Dashboard from './pages/Dashboard';
import AccountPage from './pages/AccountPage';
import LoginPage from './pages/LoginPage';
import SalaryStructurePage from './pages/SalaryStructurePage';
import PayrollProcessingPage from './pages/PayrollProcessingPage';
import PayslipPage from './pages/PayslipPage';
import FnFSettlement from './pages/FnFSettlement';
import FnFSettlementPage from './pages/FnFSettlementPage';
import PayrollVerification from './pages/PayrollVerification';
import PayrollRegister from './pages/PayrollRegister';
import SalaryPayment from './pages/SalaryPayment';
import EmployeeAdvance from './pages/EmployeeAdvance';
import LoanManagement from './pages/LoanManagement';
import ExpenseVerification from './pages/ExpenseVerification';
import Reimbursement from './pages/Reimbursement';
import TaxReports from './pages/TaxReports';
import PaymentReports from './pages/PaymentReports';
import BonusIncentives from './pages/BonusIncentives';
import EmployeeFinancialRecords from './pages/EmployeeFinancialRecords';
import AccountsSettings from './pages/AccountsSettings';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<AccountsLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/salary-structure" element={<SalaryStructurePage />} />
          <Route path="/payroll-processing" element={<PayrollProcessingPage />} />
          <Route path="/payroll-verification" element={<PayrollVerification />} />
          <Route path="/payroll-register" element={<PayrollRegister />} />
          <Route path="/payslips" element={<PayslipPage />} />
          <Route path="/salary-payment" element={<SalaryPayment />} />
          <Route path="/employee-advance" element={<EmployeeAdvance />} />
          <Route path="/loans" element={<LoanManagement />} />
          <Route path="/expense-verification" element={<ExpenseVerification />} />
          <Route path="/reimbursement" element={<Reimbursement />} />
          <Route path="/tax-reports" element={<TaxReports />} />
          <Route path="/fnf-settlement" element={<FnFSettlement />} />
          <Route path="/fnf-settlement-page" element={<FnFSettlementPage />} />
          <Route path="/payment-reports" element={<PaymentReports />} />


          <Route path="/bonus-incentives" element={<BonusIncentives />} />
          <Route path="/financial-records" element={<EmployeeFinancialRecords />} />
          <Route path="/accounts-settings" element={<AccountsSettings />} />
          <Route path="/account" element={<AccountPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
