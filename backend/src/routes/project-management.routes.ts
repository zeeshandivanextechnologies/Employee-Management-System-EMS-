import { Router } from 'express';
import { pool } from '../config/db';

/**
 * Super Admin - Project Management
 * Every screen config (tabs, columns, fields, options, charts, reports) lives here
 * and is served to the client. The frontend renders only what the backend returns.
 */

type Field = {
  key: string;
  label: string;
  type?: 'text' | 'textarea' | 'number' | 'date' | 'email' | 'url' | 'select' | 'multiselect';
  optionsKey?: string;
  required?: boolean;
  group?: string;
};

type Column = { key: string; label: string };

type Section = {
  key: string;
  label: string;
  table: string;
  projectRef?: string;
  columns: Column[];
  fields: Field[];
  defaultStatus?: string;
};

type Tab = { key: string; label: string; sections?: string[]; special?: boolean };

type Report = { key: string; label: string; section: string; status?: string };

const SECTIONS: Record<string, Section> = {
  projects: {
    key: 'projects',
    label: 'All Projects',
    table: 'projects',
    projectRef: 'project_code',
    columns: [
      { key: 'projectCode', label: 'Project ID' },
      { key: 'projectName', label: 'Project Name' },
      { key: 'clientName', label: 'Client' },
      { key: 'projectType', label: 'Project Type' },
      { key: 'department', label: 'Department' },
      { key: 'projectManager', label: 'Manager' },
      { key: 'teamCount', label: 'Team' },
      { key: 'startDate', label: 'Start Date' },
      { key: 'deadline', label: 'Deadline' },
      { key: 'progress', label: 'Progress' },
      { key: 'priority', label: 'Priority' },
      { key: 'status', label: 'Status' },
    ],
    fields: [
      { key: 'projectName', label: 'Project Name', required: true, group: 'Project Information' },
      { key: 'description', label: 'Project Description', type: 'textarea', group: 'Project Information' },
      { key: 'projectType', label: 'Project Type', type: 'select', optionsKey: 'projectType', group: 'Project Information' },
      { key: 'category', label: 'Project Category', type: 'select', optionsKey: 'projectCategory', group: 'Project Information' },
      { key: 'clientName', label: 'Client Name', group: 'Project Information' },
      { key: 'clientEmail', label: 'Client Email', type: 'email', group: 'Project Information' },
      { key: 'clientContact', label: 'Client Contact', group: 'Project Information' },
      { key: 'frontendTech', label: 'Frontend Technology', group: 'Technical Information' },
      { key: 'backendTech', label: 'Backend Technology', group: 'Technical Information' },
      { key: 'databaseTech', label: 'Database', group: 'Technical Information' },
      { key: 'framework', label: 'Framework', group: 'Technical Information' },
      { key: 'tools', label: 'Tools & Platforms', group: 'Technical Information' },
      { key: 'repoUrl', label: 'Repository URL', type: 'url', group: 'Technical Information' },
      { key: 'documentation', label: 'Project Documentation', type: 'url', group: 'Technical Information' },
      { key: 'startDate', label: 'Start Date', type: 'date', group: 'Project Timeline' },
      { key: 'expectedEndDate', label: 'Expected End Date', type: 'date', group: 'Project Timeline' },
      { key: 'deadline', label: 'Project Deadline', type: 'date', group: 'Project Timeline' },
      { key: 'duration', label: 'Project Duration', group: 'Project Timeline' },
      { key: 'priority', label: 'Project Priority', type: 'select', optionsKey: 'priority', group: 'Project Timeline' },
      { key: 'department', label: 'Select Department', type: 'select', optionsKey: 'departments', group: 'Project Assignment' },
      { key: 'projectManager', label: 'Select Project Manager', type: 'select', optionsKey: 'managers', group: 'Project Assignment' },
      { key: 'teamLead', label: 'Select Team Lead', type: 'select', optionsKey: 'employees', group: 'Project Assignment' },
      { key: 'employeeIds', label: 'Select Employees', type: 'multiselect', optionsKey: 'employees', group: 'Project Assignment' },
      { key: 'responsibilities', label: 'Set Responsibilities', type: 'textarea', group: 'Project Assignment' },
      { key: 'estimatedBudget', label: 'Estimated Budget', type: 'number', group: 'Budget Information' },
      { key: 'actualBudget', label: 'Actual Budget', type: 'number', group: 'Budget Information' },
      { key: 'resourceCost', label: 'Resource Cost', type: 'number', group: 'Budget Information' },
      { key: 'projectExpenses', label: 'Project Expenses', type: 'number', group: 'Budget Information' },
      { key: 'status', label: 'Project Status', type: 'select', optionsKey: 'projectStatus', group: 'Project Timeline' },
    ],
    defaultStatus: 'Planning',
  },
  clients: {
    key: 'clients',
    label: 'Client Information',
    table: 'project_clients',
    projectRef: 'project_id',
    columns: [
      { key: 'project_id', label: 'Project' },
      { key: 'client_name', label: 'Client Name' },
      { key: 'client_email', label: 'Email' },
      { key: 'client_contact', label: 'Contact' },
      { key: 'status', label: 'Status' },
    ],
    fields: [
      { key: 'project_id', label: 'Project', type: 'select', optionsKey: 'projects', required: true },
      { key: 'client_name', label: 'Client Name', required: true },
      { key: 'client_email', label: 'Email', type: 'email' },
      { key: 'client_contact', label: 'Contact' },
      { key: 'status', label: 'Status', type: 'select', optionsKey: 'projectStatus' },
    ],
    defaultStatus: 'Active',
  },
  teams: {
    key: 'teams',
    label: 'Project Teams',
    table: 'project_teams',
    projectRef: 'project_id',
    columns: [
      { key: 'project_id', label: 'Project' },
      { key: 'department', label: 'Department' },
      { key: 'project_manager', label: 'Project Manager' },
      { key: 'team_lead', label: 'Team Lead' },
      { key: 'status', label: 'Status' },
    ],
    fields: [
      { key: 'project_id', label: 'Project', type: 'select', optionsKey: 'projects', required: true },
      { key: 'department', label: 'Department', type: 'select', optionsKey: 'departments' },
      { key: 'project_manager', label: 'Project Manager', type: 'select', optionsKey: 'managers' },
      { key: 'team_lead', label: 'Team Lead', type: 'select', optionsKey: 'employees' },
      { key: 'status', label: 'Status', type: 'select', optionsKey: 'projectStatus' },
    ],
    defaultStatus: 'Active',
  },
  members: {
    key: 'members',
    label: 'Team Assignment',
    table: 'project_members',
    projectRef: 'project_id',
    columns: [
      { key: 'project_id', label: 'Project' },
      { key: 'employee_name', label: 'Employee' },
      { key: 'role', label: 'Role' },
      { key: 'responsibility', label: 'Responsibility' },
      { key: 'status', label: 'Status' },
    ],
    fields: [
      { key: 'project_id', label: 'Project', type: 'select', optionsKey: 'projects', required: true },
      { key: 'employee_id', label: 'Employee', type: 'select', optionsKey: 'employees', required: true },
      { key: 'employee_name', label: 'Employee Name' },
      { key: 'role', label: 'Employee Role', type: 'select', optionsKey: 'memberRole' },
      { key: 'responsibility', label: 'Responsibility', type: 'textarea' },
      { key: 'status', label: 'Status', type: 'select', optionsKey: 'projectStatus' },
    ],
    defaultStatus: 'Active',
  },
  milestones: {
    key: 'milestones',
    label: 'Project Milestones',
    table: 'project_milestones',
    projectRef: 'project_id',
    columns: [
      { key: 'project_id', label: 'Project' },
      { key: 'title', label: 'Milestone' },
      { key: 'responsible_person', label: 'Responsible Person' },
      { key: 'deadline', label: 'Deadline' },
      { key: 'progress', label: 'Progress' },
      { key: 'status', label: 'Status' },
    ],
    fields: [
      { key: 'project_id', label: 'Project', type: 'select', optionsKey: 'projects', required: true },
      { key: 'title', label: 'Milestone', required: true },
      { key: 'description', label: 'Description', type: 'textarea' },
      { key: 'responsible_person', label: 'Responsible Person', type: 'select', optionsKey: 'employees' },
      { key: 'deadline', label: 'Deadline', type: 'date' },
      { key: 'progress', label: 'Progress (%)', type: 'number' },
      { key: 'document_url', label: 'Document URL', type: 'url' },
      { key: 'status', label: 'Status', type: 'select', optionsKey: 'milestoneStatus' },
    ],
    defaultStatus: 'Pending',
  },
  tasks: {
    key: 'tasks',
    label: 'Project Tasks',
    table: 'tasks',
    projectRef: 'project_code',
    columns: [
      { key: 'taskCode', label: 'Task ID' },
      { key: 'title', label: 'Task Name' },
      { key: 'projectName', label: 'Project' },
      { key: 'assignedToName', label: 'Assigned Employee' },
      { key: 'assignedBy', label: 'Assigned By' },
      { key: 'priority', label: 'Priority' },
      { key: 'startDate', label: 'Start Date' },
      { key: 'dueDate', label: 'Due Date' },
      { key: 'progress', label: 'Progress' },
      { key: 'status', label: 'Status' },
    ],
    fields: [
      { key: 'title', label: 'Task Name', required: true },
      { key: 'projectName', label: 'Project', type: 'select', optionsKey: 'projectNames', required: true },
      { key: 'assignedToId', label: 'Assigned Employee', type: 'select', optionsKey: 'employees', required: true },
      { key: 'assignedToName', label: 'Employee Name' },
      { key: 'assignedBy', label: 'Assigned By', type: 'select', optionsKey: 'employees' },
      { key: 'priority', label: 'Priority', type: 'select', optionsKey: 'priority' },
      { key: 'startDate', label: 'Start Date', type: 'date' },
      { key: 'dueDate', label: 'Due Date', type: 'date' },
      { key: 'progress', label: 'Task Progress (%)', type: 'number' },
      { key: 'details', label: 'Task Details', type: 'textarea' },
      { key: 'status', label: 'Status', type: 'select', optionsKey: 'taskStatus' },
    ],
    defaultStatus: 'To Do',
  },
  taskAssignments: {
    key: 'taskAssignments',
    label: 'Task Assignments',
    table: 'project_task_assignments',
    projectRef: 'project_id',
    columns: [
      { key: 'task_id', label: 'Task' },
      { key: 'employee_name', label: 'Employee' },
      { key: 'role', label: 'Role' },
      { key: 'status', label: 'Status' },
    ],
    fields: [
      { key: 'project_id', label: 'Project', type: 'select', optionsKey: 'projects' },
      { key: 'task_id', label: 'Task', type: 'select', optionsKey: 'tasks' },
      { key: 'employee_id', label: 'Employee', type: 'select', optionsKey: 'employees', required: true },
      { key: 'employee_name', label: 'Employee Name' },
      { key: 'role', label: 'Role', type: 'select', optionsKey: 'memberRole' },
      { key: 'status', label: 'Status', type: 'select', optionsKey: 'taskStatus' },
    ],
    defaultStatus: 'Assigned',
  },
  timeline: {
    key: 'timeline',
    label: 'Project Timeline',
    table: 'project_timeline',
    projectRef: 'project_id',
    columns: [
      { key: 'project_id', label: 'Project' },
      { key: 'activity_type', label: 'Activity Type' },
      { key: 'title', label: 'Activity' },
      { key: 'start_date', label: 'Start Date' },
      { key: 'end_date', label: 'End Date' },
      { key: 'status', label: 'Status' },
    ],
    fields: [
      { key: 'project_id', label: 'Project', type: 'select', optionsKey: 'projects', required: true },
      { key: 'activity_type', label: 'Activity Type', type: 'select', optionsKey: 'activityType' },
      { key: 'title', label: 'Activity', required: true },
      { key: 'start_date', label: 'Start Date', type: 'date' },
      { key: 'end_date', label: 'End Date', type: 'date' },
      { key: 'responsible_person', label: 'Responsible Person', type: 'select', optionsKey: 'employees' },
      { key: 'description', label: 'Description', type: 'textarea' },
      { key: 'status', label: 'Status', type: 'select', optionsKey: 'projectStatus' },
    ],
    defaultStatus: 'Planned',
  },
  dependencies: {
    key: 'dependencies',
    label: 'Project Dependencies',
    table: 'project_dependencies',
    projectRef: 'project_id',
    columns: [
      { key: 'project_id', label: 'Project' },
      { key: 'predecessor', label: 'Predecessor' },
      { key: 'successor', label: 'Successor' },
      { key: 'dependency_type', label: 'Type' },
      { key: 'status', label: 'Status' },
    ],
    fields: [
      { key: 'project_id', label: 'Project', type: 'select', optionsKey: 'projects', required: true },
      { key: 'predecessor', label: 'Predecessor', required: true },
      { key: 'successor', label: 'Successor', required: true },
      { key: 'dependency_type', label: 'Type', type: 'select', optionsKey: 'dependencyType' },
      { key: 'status', label: 'Status', type: 'select', optionsKey: 'projectStatus' },
    ],
    defaultStatus: 'Active',
  },
  updates: {
    key: 'updates',
    label: 'Progress Updates',
    table: 'project_updates',
    projectRef: 'project_id',
    columns: [
      { key: 'project_id', label: 'Project' },
      { key: 'update_text', label: 'Update' },
      { key: 'progress', label: 'Completion (%)' },
      { key: 'reported_by', label: 'Reported By' },
      { key: 'update_date', label: 'Date' },
    ],
    fields: [
      { key: 'project_id', label: 'Project', type: 'select', optionsKey: 'projects', required: true },
      { key: 'update_text', label: 'Progress Update', type: 'textarea', required: true },
      { key: 'progress', label: 'Completion (%)', type: 'number' },
      { key: 'reported_by', label: 'Reported By', type: 'select', optionsKey: 'employees' },
      { key: 'update_date', label: 'Date', type: 'date' },
    ],
  },
  budgets: {
    key: 'budgets',
    label: 'Project Budgets',
    table: 'project_budgets',
    projectRef: 'project_id',
    columns: [
      { key: 'project_id', label: 'Project' },
      { key: 'estimated_budget', label: 'Estimated Budget' },
      { key: 'approved_budget', label: 'Approved Budget' },
      { key: 'actual_expenses', label: 'Actual Expenses' },
      { key: 'resource_cost', label: 'Resource Cost' },
      { key: 'tools_cost', label: 'Tools Cost' },
      { key: 'remaining_budget', label: 'Remaining Budget' },
      { key: 'status', label: 'Status' },
    ],
    fields: [
      { key: 'project_id', label: 'Project', type: 'select', optionsKey: 'projects', required: true },
      { key: 'estimated_budget', label: 'Estimated Budget', type: 'number' },
      { key: 'approved_budget', label: 'Approved Budget', type: 'number' },
      { key: 'resource_cost', label: 'Employee Resource Cost', type: 'number' },
      { key: 'tools_cost', label: 'Software / Tools Cost', type: 'number' },
      { key: 'external_cost', label: 'External Service Cost', type: 'number' },
      { key: 'actual_expenses', label: 'Actual Expenses', type: 'number' },
      { key: 'status', label: 'Status', type: 'select', optionsKey: 'projectStatus' },
    ],
    defaultStatus: 'Active',
  },
  expenses: {
    key: 'expenses',
    label: 'Expense History',
    table: 'project_expenses',
    projectRef: 'project_id',
    columns: [
      { key: 'project_id', label: 'Project' },
      { key: 'title', label: 'Expense' },
      { key: 'category', label: 'Category' },
      { key: 'amount', label: 'Amount' },
      { key: 'expense_date', label: 'Date' },
      { key: 'status', label: 'Status' },
    ],
    fields: [
      { key: 'project_id', label: 'Project', type: 'select', optionsKey: 'projects', required: true },
      { key: 'title', label: 'Expense Title', required: true },
      { key: 'category', label: 'Category', type: 'select', optionsKey: 'expenseCategory' },
      { key: 'amount', label: 'Amount', type: 'number', required: true },
      { key: 'expense_date', label: 'Date', type: 'date' },
      { key: 'vendor', label: 'Vendor' },
      { key: 'status', label: 'Status', type: 'select', optionsKey: 'projectStatus' },
    ],
    defaultStatus: 'Active',
  },
  documents: {
    key: 'documents',
    label: 'Project Documents',
    table: 'project_documents',
    projectRef: 'project_id',
    columns: [
      { key: 'project_id', label: 'Project' },
      { key: 'title', label: 'Document' },
      { key: 'document_type', label: 'Type' },
      { key: 'version', label: 'Version' },
      { key: 'access_permission', label: 'Access' },
      { key: 'status', label: 'Status' },
    ],
    fields: [
      { key: 'project_id', label: 'Project', type: 'select', optionsKey: 'projects', required: true },
      { key: 'title', label: 'Document Title', required: true },
      { key: 'document_type', label: 'Document Type', type: 'select', optionsKey: 'documentType' },
      { key: 'file_url', label: 'File / Document URL', type: 'url' },
      { key: 'version', label: 'Version' },
      { key: 'access_permission', label: 'Access Permission', type: 'select', optionsKey: 'accessPermission' },
      { key: 'description', label: 'Description', type: 'textarea' },
      { key: 'status', label: 'Status', type: 'select', optionsKey: 'projectStatus' },
    ],
    defaultStatus: 'Active',
  },
  issues: {
    key: 'issues',
    label: 'Project Issues',
    table: 'project_issues',
    projectRef: 'project_id',
    columns: [
      { key: 'project_id', label: 'Project' },
      { key: 'issue_no', label: 'Issue ID' },
      { key: 'title', label: 'Issue Title' },
      { key: 'reported_by', label: 'Reported By' },
      { key: 'assigned_to', label: 'Assigned To' },
      { key: 'priority', label: 'Priority' },
      { key: 'report_date', label: 'Report Date' },
      { key: 'resolution_date', label: 'Resolution Date' },
      { key: 'status', label: 'Status' },
    ],
    fields: [
      { key: 'project_id', label: 'Project', type: 'select', optionsKey: 'projects', required: true },
      { key: 'title', label: 'Issue Title', required: true },
      { key: 'description', label: 'Issue Description', type: 'textarea' },
      { key: 'reported_by', label: 'Reported By', type: 'select', optionsKey: 'employees' },
      { key: 'assigned_to', label: 'Assigned To', type: 'select', optionsKey: 'employees' },
      { key: 'priority', label: 'Priority', type: 'select', optionsKey: 'priority' },
      { key: 'report_date', label: 'Report Date', type: 'date' },
      { key: 'resolution_date', label: 'Resolution Date', type: 'date' },
      { key: 'status', label: 'Status', type: 'select', optionsKey: 'issueStatus' },
    ],
    defaultStatus: 'Open',
  },
  risks: {
    key: 'risks',
    label: 'Project Risks',
    table: 'project_risks',
    projectRef: 'project_id',
    columns: [
      { key: 'project_id', label: 'Project' },
      { key: 'title', label: 'Risk' },
      { key: 'impact', label: 'Impact' },
      { key: 'probability', label: 'Probability' },
      { key: 'owner', label: 'Owner' },
      { key: 'status', label: 'Status' },
    ],
    fields: [
      { key: 'project_id', label: 'Project', type: 'select', optionsKey: 'projects', required: true },
      { key: 'title', label: 'Risk Title', required: true },
      { key: 'description', label: 'Description', type: 'textarea' },
      { key: 'impact', label: 'Impact', type: 'select', optionsKey: 'impactLevel' },
      { key: 'probability', label: 'Probability', type: 'select', optionsKey: 'impactLevel' },
      { key: 'mitigation', label: 'Mitigation Plan', type: 'textarea' },
      { key: 'owner', label: 'Owner', type: 'select', optionsKey: 'employees' },
      { key: 'status', label: 'Status', type: 'select', optionsKey: 'riskStatus' },
    ],
    defaultStatus: 'Open',
  },
  auditLogs: {
    key: 'auditLogs',
    label: 'Project Activity Logs',
    table: 'project_audit_logs',
    projectRef: 'project_id',
    columns: [
      { key: 'project_id', label: 'Project' },
      { key: 'action', label: 'Action' },
      { key: 'details', label: 'Details' },
      { key: 'performed_by', label: 'Performed By' },
      { key: 'created_at', label: 'When' },
    ],
    fields: [],
  },
};

const TABS: Tab[] = [
  { key: 'dashboard', label: 'Project Dashboard', special: true },
  { key: 'projects', label: 'All Projects', sections: ['projects'] },
  { key: 'details', label: 'Project Details', special: true },
  { key: 'team', label: 'Team Assignment', sections: ['teams', 'members'] },
  { key: 'milestones', label: 'Project Milestones', sections: ['milestones'] },
  { key: 'tasks', label: 'Project Tasks', sections: ['tasks', 'taskAssignments'] },
  { key: 'timeline', label: 'Project Timeline / Calendar', sections: ['timeline', 'dependencies'] },
  { key: 'progress', label: 'Project Progress', sections: ['updates'] },
  { key: 'budget', label: 'Project Budget & Expenses', sections: ['budgets', 'expenses'] },
  { key: 'documents', label: 'Project Documents', sections: ['documents'] },
  { key: 'issues', label: 'Project Issues & Risks', sections: ['issues', 'risks'] },
  { key: 'reports', label: 'Project Reports', special: true },
];

const REPORTS: Report[] = [
  { key: 'all-projects', label: 'All Projects Report', section: 'projects' },
  { key: 'active-projects', label: 'Active Projects Report', section: 'projects', status: 'Active' },
  { key: 'completed-projects', label: 'Completed Projects Report', section: 'projects', status: 'Completed' },
  { key: 'delayed-projects', label: 'Delayed Projects Report', section: 'projects', status: 'Delayed' },
  { key: 'employee-wise', label: 'Employee-wise Project Report', section: 'members' },
  { key: 'manager-wise', label: 'Project Manager Report', section: 'projects' },
  { key: 'department-wise', label: 'Department-wise Project Report', section: 'projects' },
  { key: 'progress', label: 'Project Progress Report', section: 'updates' },
  { key: 'budget', label: 'Project Budget Report', section: 'budgets' },
  { key: 'milestones', label: 'Milestone Completion Report', section: 'milestones' },
  { key: 'tasks', label: 'Task Completion Report', section: 'tasks' },
  { key: 'issues-risks', label: 'Project Issues & Risks Report', section: 'issues' },
];

const OPTION_SEEDS: Record<string, string[]> = {
  projectStatus: ['Planning', 'Draft', 'Active', 'In Progress', 'Upcoming', 'On Hold', 'Delayed', 'Completed', 'Published', 'Archived', 'Cancelled'],
  projectType: ['Internal Project', 'Client Project', 'Research & Development', 'Maintenance Project', 'Product Development'],
  projectCategory: ['Development', 'Maintenance', 'Support', 'Research & Development', 'Client Work'],
  priority: ['Low', 'Medium', 'High', 'Urgent'],
  taskStatus: ['To Do', 'In Progress', 'Under Review', 'Completed', 'Blocked', 'Cancelled'],
  milestoneStatus: ['Pending', 'In Progress', 'Completed', 'Delayed'],
  issueStatus: ['Open', 'In Progress', 'Resolved', 'Closed'],
  riskStatus: ['Open', 'Monitoring', 'Mitigated', 'Closed'],
  memberRole: ['Frontend Developer', 'Backend Developer', 'UI/UX Designer', 'QA Tester', 'Project Manager', 'Team Lead', 'Business Analyst', 'DevOps Engineer'],
  documentType: ['Project Requirement Document', 'SRS Document', 'Project Proposal', 'UI/UX Design', 'Technical Documentation', 'API Documentation', 'Meeting Notes', 'Client Agreement', 'Project Report'],
  expenseCategory: ['Employee Resource Cost', 'Software / Tools Cost', 'External Service Cost', 'Infrastructure', 'Other'],
  accessPermission: ['Public', 'Team', 'Manager', 'Private'],
  activityType: ['Project Start', 'Milestone', 'Task Deadline', 'Employee Assignment', 'Dependency', 'Delayed Activity', 'Project End'],
  dependencyType: ['Finish to Start', 'Start to Start', 'Finish to Finish', 'Start to Finish'],
  impactLevel: ['Low', 'Medium', 'High', 'Critical'],
};

const router = Router();
let tablesReady = false;

function dateOnly(value: any) {
  if (!value) return '';
  if (typeof value === 'string') return value.slice(0, 10);
  try {
    return new Date(value).toISOString().slice(0, 10);
  } catch {
    return String(value);
  }
}

function num(value: any) {
  const n = Number(value || 0);
  return Number.isFinite(n) ? n : 0;
}

function statusOf(row: any) {
  return String(row?.status || row?.Status || '').toLowerCase();
}

async function ensureTables() {
  if (tablesReady) return;
  const statements = [
    `CREATE TABLE IF NOT EXISTS project_option_sets (
       option_type VARCHAR(60) NOT NULL,
       option_value VARCHAR(150) NOT NULL,
       sort_order INTEGER DEFAULT 0,
       PRIMARY KEY (option_type, option_value)
     )`,
    `CREATE TABLE IF NOT EXISTS project_clients (
       id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
       project_id UUID,
       client_name VARCHAR(200), client_email VARCHAR(160), client_contact VARCHAR(80),
       status VARCHAR(40) DEFAULT 'Active', company_id VARCHAR(60), created_at TIMESTAMPTZ DEFAULT NOW()
     )`,
    `CREATE TABLE IF NOT EXISTS project_teams (
       id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
       project_id UUID, department VARCHAR(120), project_manager VARCHAR(150), team_lead VARCHAR(150),
       status VARCHAR(40) DEFAULT 'Active', company_id VARCHAR(60), created_at TIMESTAMPTZ DEFAULT NOW()
     )`,
    `CREATE TABLE IF NOT EXISTS project_members (
       id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
       project_id UUID, employee_id VARCHAR(60), employee_name VARCHAR(150), role VARCHAR(80),
       responsibility TEXT, status VARCHAR(40) DEFAULT 'Active', company_id VARCHAR(60), created_at TIMESTAMPTZ DEFAULT NOW()
     )`,
    `CREATE TABLE IF NOT EXISTS project_milestones (
       id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
       project_id UUID, title VARCHAR(200) NOT NULL, description TEXT, responsible_person VARCHAR(150),
       deadline DATE, progress INTEGER DEFAULT 0, document_url TEXT,
       status VARCHAR(40) DEFAULT 'Pending', company_id VARCHAR(60), created_at TIMESTAMPTZ DEFAULT NOW()
     )`,
    `CREATE TABLE IF NOT EXISTS project_task_assignments (
       id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
       project_id UUID, task_id UUID, employee_id VARCHAR(60), employee_name VARCHAR(150),
       role VARCHAR(80), status VARCHAR(40) DEFAULT 'Assigned', created_at TIMESTAMPTZ DEFAULT NOW()
     )`,
    `CREATE TABLE IF NOT EXISTS project_timeline (
       id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
       project_id UUID, activity_type VARCHAR(80), title VARCHAR(200), start_date DATE, end_date DATE,
       responsible_person VARCHAR(150), description TEXT, status VARCHAR(40) DEFAULT 'Planned',
       company_id VARCHAR(60), created_at TIMESTAMPTZ DEFAULT NOW()
     )`,
    `CREATE TABLE IF NOT EXISTS project_dependencies (
       id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
       project_id UUID, predecessor VARCHAR(200), successor VARCHAR(200), dependency_type VARCHAR(80),
       status VARCHAR(40) DEFAULT 'Active', created_at TIMESTAMPTZ DEFAULT NOW()
     )`,
    `CREATE TABLE IF NOT EXISTS project_updates (
       id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
       project_id UUID, update_text TEXT, progress INTEGER DEFAULT 0, reported_by VARCHAR(150),
       update_date DATE DEFAULT CURRENT_DATE, company_id VARCHAR(60), created_at TIMESTAMPTZ DEFAULT NOW()
     )`,
    `CREATE TABLE IF NOT EXISTS project_budgets (
       id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
       project_id UUID, estimated_budget NUMERIC(14,2) DEFAULT 0, approved_budget NUMERIC(14,2) DEFAULT 0,
       resource_cost NUMERIC(14,2) DEFAULT 0, tools_cost NUMERIC(14,2) DEFAULT 0, external_cost NUMERIC(14,2) DEFAULT 0,
       actual_expenses NUMERIC(14,2) DEFAULT 0, status VARCHAR(40) DEFAULT 'Active',
       company_id VARCHAR(60), created_at TIMESTAMPTZ DEFAULT NOW()
     )`,
    `CREATE TABLE IF NOT EXISTS project_expenses (
       id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
       project_id UUID, title VARCHAR(200), category VARCHAR(80), amount NUMERIC(14,2) DEFAULT 0,
       expense_date DATE, vendor VARCHAR(150), status VARCHAR(40) DEFAULT 'Active',
       company_id VARCHAR(60), created_at TIMESTAMPTZ DEFAULT NOW()
     )`,
    `CREATE TABLE IF NOT EXISTS project_documents (
       id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
       project_id UUID, title VARCHAR(200), document_type VARCHAR(80), file_url TEXT, version VARCHAR(30),
       access_permission VARCHAR(40) DEFAULT 'Team', description TEXT, status VARCHAR(40) DEFAULT 'Active',
       company_id VARCHAR(60), created_at TIMESTAMPTZ DEFAULT NOW()
     )`,
    `CREATE TABLE IF NOT EXISTS project_issues (
       id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
       issue_no VARCHAR(40), project_id UUID, title VARCHAR(200), description TEXT, reported_by VARCHAR(150),
       assigned_to VARCHAR(150), priority VARCHAR(30) DEFAULT 'Medium', report_date DATE, resolution_date DATE,
       status VARCHAR(40) DEFAULT 'Open', company_id VARCHAR(60), created_at TIMESTAMPTZ DEFAULT NOW()
     )`,
    `CREATE TABLE IF NOT EXISTS project_risks (
       id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
       project_id UUID, title VARCHAR(200), description TEXT, impact VARCHAR(30), probability VARCHAR(30),
       mitigation TEXT, owner VARCHAR(150), status VARCHAR(40) DEFAULT 'Open',
       company_id VARCHAR(60), created_at TIMESTAMPTZ DEFAULT NOW()
     )`,
    `CREATE TABLE IF NOT EXISTS project_audit_logs (
       id UUID PRIMARY KEY DEFAULT gen_random_uuid(), project_id UUID, action VARCHAR(120), details TEXT,
       performed_by VARCHAR(150), company_id VARCHAR(60), created_at TIMESTAMPTZ DEFAULT NOW()
     )`,
    `ALTER TABLE projects ADD COLUMN IF NOT EXISTS company_id VARCHAR(60)`,
    `ALTER TABLE tasks ADD COLUMN IF NOT EXISTS project_id UUID`,
    `ALTER TABLE tasks ADD COLUMN IF NOT EXISTS start_date DATE`,
    `ALTER TABLE tasks ADD COLUMN IF NOT EXISTS assigned_by VARCHAR(150)`,
    `ALTER TABLE tasks ADD COLUMN IF NOT EXISTS progress INTEGER DEFAULT 0`,
  ];

  for (const sql of statements) {
    try {
      await pool.query(sql);
    } catch {
      // keep serving other sections if one statement is not supported
    }
  }

  for (const [type, values] of Object.entries(OPTION_SEEDS)) {
    for (let i = 0; i < values.length; i++) {
      try {
        await pool.query(
          `INSERT INTO project_option_sets (option_type, option_value, sort_order)
           VALUES ($1,$2,$3) ON CONFLICT (option_type, option_value) DO NOTHING`,
          [type, values[i], i]
        );
      } catch {
        // ignore
      }
    }
  }

  try {
    await pool.query(
      `CREATE INDEX IF NOT EXISTS idx_project_members_project ON project_members (project_id)`
    );
  } catch {
    // ignore
  }

  tablesReady = true;
}

async function safeQuery(sql: string, params: any[] = []) {
  try {
    const result = await pool.query(sql, params);
    return result.rows || [];
  } catch {
    return [];
  }
}

function mapProject(row: any, members: any[] = [], tasks: any[] = []) {
  const details = typeof row.details === 'object' && row.details !== null ? row.details : {};
  const projectKey = String(row.project_code || row.project_name || '');
  const relatedTasks = tasks.filter(
    (t) => String(t.projectName || t.project_name || '') === String(row.project_name || '')
  );
  const taskProgress = relatedTasks.length
    ? Math.round(relatedTasks.reduce((sum, t) => sum + num(t.progress), 0) / relatedTasks.length)
    : 0;
  const derivedProgress =
    statusOf(row) === 'completed'
      ? 100
      : taskProgress || num(details.progress) || num(row.progress) || 0;
  const deadline = dateOnly(row.deadline);
  const delayed = Boolean(deadline && new Date(deadline) < new Date() && statusOf(row) !== 'completed');
  const team = members.filter(
    (m) =>
      String(m.project_id || '') === String(row.id || '') ||
      String(m.project_code || '') === projectKey
  );

  return {
    id: row.id,
    projectCode: row.project_code || '',
    projectName: row.project_name || '',
    clientName: row.client_name || 'Internal',
    projectManager: row.project_manager || '',
    techStack: row.tech_stack || '',
    startDate: dateOnly(row.start_date),
    deadline,
    status: delayed && statusOf(row) !== 'delayed' ? 'Delayed' : row.status || '',
    teamCount: team.length || (Array.isArray(row.team_members) ? row.team_members.length : 0),
    progress: derivedProgress,
    companyId: row.company_id || '',
    createdAt: row.created_at,
    details: {
      ...details,
      projectType: details.projectType || details.project_type || '',
      category: details.category || '',
      department: details.department || '',
      priority: details.priority || 'Medium',
      teamLead: details.teamLead || details.team_lead || '',
      employeeIds: details.employeeIds || [],
      responsibilities: details.responsibilities || '',
      estimatedBudget: details.estimatedBudget || 0,
      actualBudget: details.actualBudget || 0,
      resourceCost: details.resourceCost || 0,
      projectExpenses: details.projectExpenses || 0,
      progress: derivedProgress,
    },
  };
}

function mapTask(row: any) {
  return {
    id: row.id,
    taskCode: row.task_code || '',
    title: row.title || '',
    projectName: row.project_name || '',
    assignedToId: row.assigned_to_id || '',
    assignedToName: row.assigned_to_name || '',
    assignedBy: row.assigned_by || '',
    priority: row.priority || 'Medium',
    startDate: dateOnly(row.start_date),
    dueDate: dateOnly(row.due_date),
    status: row.status || 'To Do',
    progress: num(row.progress),
    details: typeof row.details === 'object' && row.details !== null ? row.details : {},
    createdAt: row.created_at,
  };
}

const PROJECT_DETAIL_KEYS = [
  'projectCode', 'projectName', 'clientName', 'clientEmail', 'clientContact', 'description',
  'projectType', 'category', 'frontendTech', 'backendTech', 'databaseTech', 'framework',
  'tools', 'repoUrl', 'documentation', 'startDate', 'expectedEndDate', 'deadline', 'duration',
  'priority', 'department', 'projectManager', 'teamLead', 'employeeIds', 'responsibilities',
  'estimatedBudget', 'actualBudget', 'resourceCost', 'projectExpenses',
];

async function readCollection(sectionKey: string, projectFilter?: string) {
  const section = SECTIONS[sectionKey];
  if (!section) return [];
  const ref = section.projectRef;
  const where = projectFilter && ref ? ` WHERE ${ref} = $1` : '';
  const params = projectFilter && ref ? [projectFilter] : [];
  let rows = await safeQuery(`SELECT * FROM ${section.table}${where} ORDER BY created_at DESC LIMIT 500`, params);

  if (sectionKey === 'projects') {
    const [members, tasks] = await Promise.all([
      safeQuery(`SELECT * FROM project_members`),
      safeQuery(`SELECT * FROM tasks`),
    ]);
    return rows.map((r) => {
      const p = mapProject(r, members, tasks.map(mapTask));
      return {
        ...p,
        projectType: p.details.projectType,
        department: p.details.department,
        priority: p.details.priority,
        teamCount: p.teamCount,
      };
    });
  }
  if (sectionKey === 'tasks') return rows.map(mapTask);
  return rows;
}

function logAction(payload: any, action: string, performedBy: string) {
  const projectId = payload?.project_id || payload?.projectId || null;
  pool
    .query(
      `INSERT INTO project_audit_logs (project_id, action, details, performed_by)
       VALUES ($1,$2,$3,$4)`,
      [projectId, action, JSON.stringify(payload || {}).slice(0, 2000), performedBy || 'Super Admin']
    )
    .catch(() => {});
}

// ---------- aggregate screen config + data ----------
router.get('/overview', async (req, res) => {
  try {
    await ensureTables();
    const companyId = String(req.query.companyId || '').trim();
    const companyWhere = companyId ? ' WHERE company_id = $1' : '';
    const companyParams = companyId ? [companyId] : [];

    const [
      optionRows, projectRows, taskRows, memberRows, milestoneRows, budgetRows,
      expenseRows, updateRows, employeeRows, departmentRows, clientRows, teamRows,
      timelineRows, issueRows, riskRows, docRows,
    ] = await Promise.all([
      safeQuery(`SELECT option_type, option_value FROM project_option_sets ORDER BY option_type, sort_order`),
      safeQuery(`SELECT * FROM projects${companyWhere} ORDER BY created_at DESC LIMIT 500`, companyParams),
      safeQuery(`SELECT * FROM tasks ORDER BY created_at DESC LIMIT 500`),
      safeQuery(`SELECT * FROM project_members ORDER BY created_at DESC LIMIT 500`),
      safeQuery(`SELECT * FROM project_milestones ORDER BY created_at DESC LIMIT 500`),
      safeQuery(`SELECT * FROM project_budgets ORDER BY created_at DESC LIMIT 500`),
      safeQuery(`SELECT * FROM project_expenses ORDER BY created_at DESC LIMIT 500`),
      safeQuery(`SELECT * FROM project_updates ORDER BY created_at DESC LIMIT 500`),
      safeQuery(`SELECT employee_code AS value, full_name AS label, department, designation FROM employees ORDER BY full_name ASC LIMIT 500`),
      safeQuery(`SELECT data->>'name' AS name FROM ems_departments WHERE data->>'status' = 'Active' ORDER BY data->>'name' ASC`).catch(() => []),
      safeQuery(`SELECT * FROM project_clients ORDER BY created_at DESC LIMIT 200`),
      safeQuery(`SELECT * FROM project_teams ORDER BY created_at DESC LIMIT 200`),
      safeQuery(`SELECT * FROM project_timeline ORDER BY created_at DESC LIMIT 500`),
      safeQuery(`SELECT * FROM project_issues ORDER BY created_at DESC LIMIT 500`),
      safeQuery(`SELECT * FROM project_risks ORDER BY created_at DESC LIMIT 500`),
      safeQuery(`SELECT * FROM project_documents ORDER BY created_at DESC LIMIT 500`),
    ]);

    const employees = employeeRows.map((e: any) => ({
      value: e.value || e.employee_code || '',
      label: e.label || e.full_name || '',
      department: e.department || '',
      designation: e.designation || '',
    }));
    const projects = projectRows.map((r: any) => mapProject(r, memberRows, taskRows.map(mapTask)));
    const managers = employees.filter((e: any) =>
      /manager|lead|head/i.test(String(e.designation || ''))
    );
    const departments = Array.from(
      new Set([
        ...departmentRows.map((d: any) => d.name).filter(Boolean),
        ...employees.map((e: any) => e.department).filter(Boolean),
      ])
    ).sort();
    const projectOptions = projects.map((p: any) => ({ value: p.id, label: p.projectName, code: p.projectCode }));

    const options: Record<string, any[]> = {
      departments,
      employees,
      managers,
      projects: projectOptions,
      projectNames: projects.map((p: any) => p.projectName),
      tasks: taskRows.map((t: any) => ({ value: t.id, label: t.title })),
    };
    for (const row of optionRows) {
      const key = String(row.option_type);
      if (!options[key]) options[key] = [];
      options[key].push(String(row.option_value));
    }
    // Keep DB values visible in option lists too (data stays dynamic).
    const addDistinct = (key: string, values: string[]) => {
      const seen = new Set((options[key] || []).map(String));
      values.filter(Boolean).forEach((v) => {
        if (!seen.has(v)) {
          seen.add(v);
          options[key].push(v);
        }
      });
    };
    addDistinct('projectStatus', projects.map((p: any) => p.status));
    addDistinct('taskStatus', taskRows.map((t: any) => t.status));
    addDistinct('milestoneStatus', milestoneRows.map((m: any) => m.status));
    addDistinct('issueStatus', issueRows.map((i: any) => i.status));
    addDistinct('riskStatus', riskRows.map((r: any) => r.status));
    addDistinct('priority', [...projects.map((p: any) => p.details?.priority), ...taskRows.map((t: any) => t.priority)]);
    addDistinct('documentType', docRows.map((d: any) => d.document_type));
    addDistinct('expenseCategory', expenseRows.map((e: any) => e.category));
    addDistinct('memberRole', memberRows.map((m: any) => m.role));
    addDistinct('activityType', timelineRows.map((t: any) => t.activity_type));
    addDistinct('dependencyType', []);
    addDistinct('accessPermission', docRows.map((d: any) => d.access_permission));
    addDistinct('impactLevel', riskRows.map((r: any) => r.impact));

    const statusCount = (status: string) =>
      projects.filter((p: any) => String(p.status).toLowerCase() === status.toLowerCase()).length;
    const delayedCount = projects.filter((p: any) => String(p.status).toLowerCase() === 'delayed').length;
    const avgProgress = projects.length
      ? Math.round(projects.reduce((sum: number, p: any) => sum + num(p.progress), 0) / projects.length)
      : 0;
    const budgetTotal = budgetRows.reduce((sum: number, b: any) => sum + num(b.estimated_budget), 0);
    const expenseTotal = expenseRows.reduce((sum: number, e: any) => sum + num(e.amount), 0);

    const stats = [
      { key: 'totalProjects', label: 'Total Projects', value: projects.length, tone: 'violet' },
      { key: 'activeProjects', label: 'Active Projects', value: statusCount('Active') + statusCount('In Progress'), tone: 'indigo' },
      { key: 'upcomingProjects', label: 'Upcoming Projects', value: statusCount('Upcoming'), tone: 'amber' },
      { key: 'completedProjects', label: 'Completed Projects', value: statusCount('Completed'), tone: 'emerald' },
      { key: 'onHoldProjects', label: 'On Hold Projects', value: statusCount('On Hold'), tone: 'slate' },
      { key: 'delayedProjects', label: 'Delayed Projects', value: delayedCount, tone: 'rose' },
      { key: 'totalTeams', label: 'Total Teams', value: teamRows.length, tone: 'purple' },
      { key: 'totalMembers', label: 'Total Project Members', value: memberRows.length, tone: 'sky' },
    ];

    const statusLabels = Array.from(new Set(projects.map((p: any) => p.status).filter(Boolean)));
    const monthMap: Record<string, number> = {};
    projects.forEach((p: any) => {
      const key = String(p.createdAt || '').slice(0, 7);
      if (key) monthMap[key] = (monthMap[key] || 0) + 1;
    });
    const deptMap: Record<string, number> = {};
    projects.forEach((p: any) => {
      const d = p.details?.department || 'Unassigned';
      deptMap[d] = (deptMap[d] || 0) + 1;
    });

    const charts = [
      {
        key: 'status', title: 'Project Status Overview', type: 'pie',
        labels: statusLabels, series: statusLabels.map((s) => statusCount(String(s))),
      },
      {
        key: 'growth', title: 'Monthly Project Growth', type: 'bar',
        labels: Object.keys(monthMap).sort(), series: Object.keys(monthMap).sort().map((k) => monthMap[k]),
      },
      {
        key: 'departments', title: 'Department-wise Projects', type: 'bar',
        labels: Object.keys(deptMap), series: Object.keys(deptMap).map((k) => deptMap[k]),
      },
      {
        key: 'completion', title: 'Project Completion', type: 'donut',
        labels: ['Completed', 'Remaining'], series: [statusCount('Completed'), Math.max(projects.length - statusCount('Completed'), 0)],
      },
      {
        key: 'budget', title: 'Project Budget Overview', type: 'bar',
        labels: ['Estimated', 'Actual Expenses'], series: [budgetTotal, expenseTotal],
      },
    ];

    const progressMeta = [
      { label: 'Overall Progress', value: `${avgProgress}%` },
      { label: 'Completed Tasks', value: taskRows.filter((t: any) => statusOf(t) === 'completed').length },
      { label: 'Pending Tasks', value: taskRows.filter((t: any) => !['completed', 'cancelled'].includes(statusOf(t))).length },
      { label: 'In Progress Tasks', value: taskRows.filter((t: any) => statusOf(t) === 'in progress').length },
      { label: 'Overdue Tasks', value: taskRows.filter((t: any) => t.due_date && new Date(t.due_date) < new Date() && statusOf(t) !== 'completed').length },
      { label: 'Completed Milestones', value: milestoneRows.filter((m: any) => statusOf(m) === 'completed').length },
      { label: 'Pending Milestones', value: milestoneRows.filter((m: any) => statusOf(m) !== 'completed').length },
    ];

    const detailGroups = [
      { label: 'Project Overview', keys: ['projectCode', 'projectName', 'clientName', 'projectManager', 'status', 'progress'] },
      { label: 'Project Information', keys: ['description', 'projectType', 'category', 'clientEmail', 'clientContact'] },
      { label: 'Technical Information', keys: ['frontendTech', 'backendTech', 'databaseTech', 'framework', 'tools', 'repoUrl', 'documentation'] },
      { label: 'Project Timeline', keys: ['startDate', 'expectedEndDate', 'deadline', 'duration', 'priority'] },
      { label: 'Project Assignment', keys: ['department', 'teamLead', 'employeeIds', 'responsibilities'] },
      { label: 'Project Budget', keys: ['estimatedBudget', 'actualBudget', 'resourceCost', 'projectExpenses'] },
    ];

    const collections: Record<string, any[]> = {
      projects,
      clients: clientRows,
      teams: teamRows,
      members: memberRows,
      milestones: milestoneRows,
      tasks: taskRows.map(mapTask),
      taskAssignments: await readCollection('taskAssignments'),
      timeline: timelineRows,
      dependencies: await readCollection('dependencies'),
      updates: updateRows,
      budgets: budgetRows,
      expenses: expenseRows,
      documents: docRows,
      issues: issueRows,
      risks: riskRows,
      auditLogs: await readCollection('auditLogs'),
    };

    res.json({
      success: true,
      data: {
        tabs: TABS,
        sections: SECTIONS,
        reports: REPORTS,
        options,
        stats,
        charts,
        progressMeta,
        detailGroups,
        collections,
        projectFormGroups: Array.from(
          new Set(SECTIONS.projects.fields.map((f) => f.group || 'Project Information'))
        ),
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to load project overview' });
  }
});

// ---------- generic CRUD for every configured section ----------
router.get('/records/:section', async (req, res) => {
  const rows = await readCollection(req.params.section, String(req.query.projectId || '').trim() || undefined);
  res.json({ success: true, data: rows });
});

function cleanPayload(section: Section, body: any) {
  const allowed = new Set([
    ...section.fields.map((f) => f.key),
    'id', 'projectId', 'project_id', 'status', 'companyId', 'company_id',
  ]);
  const out: Record<string, any> = {};
  Object.entries(body || {}).forEach(([key, value]) => {
    if (allowed.has(key) && value !== undefined && value !== '') out[key] = value;
  });
  return out;
}

router.post('/records/:section', async (req, res) => {
  try {
    await ensureTables();
    const section = SECTIONS[req.params.section];
    if (!section) return res.status(404).json({ success: false, message: 'Unknown section' });
    if (!section.fields.length) return res.status(400).json({ success: false, message: 'Section is read-only' });
    const payload = cleanPayload(section, req.body);
    const missing = section.fields.find((f) => f.required && !payload[f.key]);
    if (missing) return res.status(400).json({ success: false, message: `${missing.label} is required` });

    if (section.key === 'projects') {
      const detail: Record<string, any> = {};
      PROJECT_DETAIL_KEYS.forEach((key) => {
        if (key !== 'projectName' && key !== 'clientName' && key !== 'projectManager' && payload[key] !== undefined) {
          detail[key] = payload[key];
        }
      });
      const employeeIds = Array.isArray(payload.employeeIds) ? payload.employeeIds : [];
      const code = payload.projectCode || `PRJ-${Date.now().toString().slice(-6)}`;
      const r = await pool.query(
        `INSERT INTO projects (project_code, project_name, client_name, project_manager, tech_stack,
          start_date, deadline, status, team_members, details, company_id)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
        [
          code, payload.projectName, payload.clientName || 'Internal', payload.projectManager || '',
          [payload.frontendTech, payload.backendTech, payload.databaseTech].filter(Boolean).join(', '),
          payload.startDate || null, payload.deadline || null, payload.status || section.defaultStatus || 'Planning',
          JSON.stringify(employeeIds.map((id: any) => ({ employeeId: id }))), JSON.stringify(detail), payload.companyId || null,
        ]
      );
      logAction({ ...payload, project_id: r.rows[0]?.id }, 'Project created', payload.createdBy);
      return res.status(201).json({ success: true, data: mapProject(r.rows[0]) });
    }

    const values: any = { ...payload };
    if (section.key === 'tasks') {
      values.task_code = payload.taskCode || `TSK-${Date.now().toString().slice(-6)}`;
      values.details = typeof payload.details === 'string' ? { note: payload.details } : payload.details || {};
      if (values.assignedToId && !values.assignedToName) {
        const emp = await safeQuery(`SELECT full_name FROM employees WHERE employee_code = $1 LIMIT 1`, [values.assignedToId]);
        values.assignedToName = emp[0]?.full_name || values.assignedToId;
      }
    }
    if (section.key === 'members' && values.employee_id && !values.employee_name) {
      const emp = await safeQuery(`SELECT full_name FROM employees WHERE employee_code = $1 LIMIT 1`, [values.employee_id]);
      values.employee_name = emp[0]?.full_name || values.employee_id;
    }
    if (section.key === 'issues' && !values.issue_no) {
      values.issue_no = `ISS-${Date.now().toString().slice(-6)}`;
    }
    if (section.defaultStatus && !values.status) values.status = section.defaultStatus;

    const columnMap: Record<string, string> = {
      projectId: 'project_id', taskCode: 'task_code', assignedToId: 'assigned_to_id',
      assignedToName: 'assigned_to_name', assignedBy: 'assigned_by', startDate: 'start_date',
      dueDate: 'due_date', projectName: 'project_name', progress: 'progress',
    };
    const dbRow: Record<string, any> = {};
    Object.entries(values).forEach(([key, value]) => {
      const column = columnMap[key] || key;
      dbRow[column] = typeof value === 'object' && value !== null ? JSON.stringify(value) : value;
    });
    const columns = Object.keys(dbRow);
    const placeholders = columns.map((_, i) => `$${i + 1}`);
    const r = await pool.query(
      `INSERT INTO ${section.table} (${columns.join(',')}) VALUES (${placeholders.join(',')}) RETURNING *`,
      columns.map((c) => dbRow[c])
    );
    logAction({ ...values, project_id: values.project_id || null }, `${section.label} created`, payload.createdBy);
    res.status(201).json({ success: true, data: r.rows[0] });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to save record' });
  }
});

router.put('/records/:section/:id', async (req, res) => {
  try {
    await ensureTables();
    const section = SECTIONS[req.params.section];
    if (!section) return res.status(404).json({ success: false, message: 'Unknown section' });
    const id = req.params.id;
    const payload = cleanPayload(section, req.body);
    if (section.key === 'projects') {
      const existing = await safeQuery(`SELECT details FROM projects WHERE id::text = $1 OR project_code = $1 LIMIT 1`, [id]);
      const detail: Record<string, any> = { ...(existing[0]?.details || {}) };
      PROJECT_DETAIL_KEYS.forEach((key) => {
        if (key !== 'projectName' && key !== 'clientName' && key !== 'projectManager' && payload[key] !== undefined) {
          detail[key] = payload[key];
        }
      });
      const r = await pool.query(
        `UPDATE projects SET
           project_name = COALESCE($2, project_name), client_name = COALESCE($3, client_name),
           project_manager = COALESCE($4, project_manager), tech_stack = COALESCE($5, tech_stack),
           start_date = COALESCE($6, start_date), deadline = COALESCE($7, deadline),
           status = COALESCE($8, status), details = $9
         WHERE id::text = $1 OR project_code = $1 RETURNING *`,
        [
          id, payload.projectName, payload.clientName, payload.projectManager,
          payload.techStack || [payload.frontendTech, payload.backendTech, payload.databaseTech].filter(Boolean).join(', ') || null,
          payload.startDate || null, payload.deadline || null, payload.status, JSON.stringify(detail),
        ]
      );
      if (!r.rows.length) return res.status(404).json({ success: false, message: 'Project not found' });
      logAction({ ...payload, project_id: id }, `${section.label} updated`, payload.createdBy);
      return res.json({ success: true, data: mapProject(r.rows[0]) });
    }

    const columnMap: Record<string, string> = {
      projectId: 'project_id', taskCode: 'task_code', assignedToId: 'assigned_to_id',
      assignedToName: 'assigned_to_name', assignedBy: 'assigned_by', startDate: 'start_date',
      dueDate: 'due_date', projectName: 'project_name', progress: 'progress',
    };
    const dbRow: Record<string, any> = {};
    Object.entries(payload).forEach(([key, value]) => {
      const column = columnMap[key] || key;
      dbRow[column] = typeof value === 'object' && value !== null ? JSON.stringify(value) : value;
    });
    const entries = Object.entries(dbRow);
    const sets = entries.map(([column], i) => `${column} = $${i + 2}`);
    const r = await pool.query(
      `UPDATE ${section.table} SET ${sets.join(', ')} WHERE id::text = $1 RETURNING *`,
      [id, ...entries.map(([, value]) => value)]
    );
    if (!r.rows.length) return res.status(404).json({ success: false, message: 'Record not found' });
    logAction({ ...payload, project_id: payload.project_id || payload.projectId || null }, `${section.label} updated`, payload.createdBy);
    res.json({ success: true, data: section.key === 'tasks' ? mapTask(r.rows[0]) : r.rows[0] });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to update record' });
  }
});

router.delete('/records/:section/:id', async (req, res) => {
  try {
    await ensureTables();
    const section = SECTIONS[req.params.section];
    if (!section) return res.status(404).json({ success: false, message: 'Unknown section' });
    const r = await pool.query(`DELETE FROM ${section.table} WHERE id::text = $1 RETURNING id`, [req.params.id]);
    if (!r.rows.length) return res.status(404).json({ success: false, message: 'Record not found' });
    logAction({ id: req.params.id }, `${section.label} deleted`, req.body?.performedBy);
    res.json({ success: true, message: 'Record deleted' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to delete record' });
  }
});

// ---------- reports ----------
router.get('/reports', async (_req, res) => {
  await ensureTables();
  res.json({ success: true, data: REPORTS });
});

router.get('/reports/:key', async (req, res) => {
  try {
    await ensureTables();
    const report = REPORTS.find((r) => r.key === req.params.key);
    if (!report) return res.status(404).json({ success: false, message: 'Report not found' });
    let rows = await readCollection(report.section);
    if (report.status) {
      rows = rows.filter((r: any) => String(r.status || '').toLowerCase() === report.status!.toLowerCase());
    }
    res.json({ success: true, data: { label: report.label, columns: SECTIONS[report.section]?.columns || [], rows } });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to build report' });
  }
});

export default router;
