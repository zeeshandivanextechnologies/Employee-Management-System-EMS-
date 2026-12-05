-- Core EMS PostgreSQL Schema (Starter)

CREATE TABLE IF NOT EXISTS companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(150) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES companies(id),
  email VARCHAR(180) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role VARCHAR(40) NOT NULL DEFAULT 'employee',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS employees (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE REFERENCES users(id),
  company_id UUID REFERENCES companies(id),
  employee_code VARCHAR(40) UNIQUE NOT NULL,
  full_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  designation VARCHAR(100),
  email VARCHAR(180),
  joining_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'Active',
  profile_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS attendance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id UUID NOT NULL REFERENCES employees(id),
  work_date DATE NOT NULL,
  check_in TIMESTAMPTZ,
  check_out TIMESTAMPTZ,
  status VARCHAR(30) NOT NULL DEFAULT 'Present',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS leave_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id UUID NOT NULL REFERENCES employees(id),
  leave_type VARCHAR(50) NOT NULL,
  from_date DATE NOT NULL,
  to_date DATE NOT NULL,
  reason TEXT,
  status VARCHAR(30) NOT NULL DEFAULT 'Pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS job_openings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  department VARCHAR(100) NOT NULL,
  designation VARCHAR(100),
  vacancies INT NOT NULL DEFAULT 1,
  employment_type VARCHAR(50),
  work_mode VARCHAR(50),
  status VARCHAR(30) NOT NULL DEFAULT 'Open',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS appraisals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appraisal_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  current_designation VARCHAR(100),
  new_designation VARCHAR(100),
  current_ctc NUMERIC(12,2) DEFAULT 0,
  increment_pct NUMERIC(5,2) DEFAULT 0,
  new_ctc NUMERIC(12,2) DEFAULT 0,
  effective_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS performance_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  review_code VARCHAR(40) UNIQUE NOT NULL,
  cycle_name VARCHAR(150) NOT NULL,
  review_period VARCHAR(60),
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  designation VARCHAR(100),
  reviewer_name VARCHAR(150),
  overall_rating NUMERIC(3,1) DEFAULT 0,
  status VARCHAR(40) NOT NULL DEFAULT 'Self Review Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS appraisals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appraisal_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  current_designation VARCHAR(100),
  new_designation VARCHAR(100),
  current_ctc NUMERIC(12,2) DEFAULT 0,
  increment_pct NUMERIC(5,2) DEFAULT 0,
  new_ctc NUMERIC(12,2) DEFAULT 0,
  effective_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS leave_policies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  policy_code VARCHAR(40) UNIQUE NOT NULL,
  policy_name VARCHAR(150) NOT NULL,
  leave_type VARCHAR(60) NOT NULL,
  department VARCHAR(100),
  employment_type VARCHAR(50),
  days_per_year INT NOT NULL DEFAULT 12,
  carry_forward VARCHAR(10) NOT NULL DEFAULT 'No',
  status VARCHAR(30) NOT NULL DEFAULT 'Active',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  rules JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS shifts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shift_code VARCHAR(40) UNIQUE NOT NULL,
  shift_name VARCHAR(150) NOT NULL,
  shift_type VARCHAR(50),
  department VARCHAR(100),
  start_time VARCHAR(20),
  end_time VARCHAR(20),
  break_start VARCHAR(20),
  break_end VARCHAR(20),
  total_hours VARCHAR(30),
  grace_minutes INT DEFAULT 15,
  weekly_off VARCHAR(60),
  status VARCHAR(30) NOT NULL DEFAULT 'Active',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS appraisals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appraisal_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  current_designation VARCHAR(100),
  new_designation VARCHAR(100),
  current_ctc NUMERIC(12,2) DEFAULT 0,
  increment_pct NUMERIC(5,2) DEFAULT 0,
  new_ctc NUMERIC(12,2) DEFAULT 0,
  effective_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS performance_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  review_code VARCHAR(40) UNIQUE NOT NULL,
  cycle_name VARCHAR(150) NOT NULL,
  review_period VARCHAR(60),
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  designation VARCHAR(100),
  reviewer_name VARCHAR(150),
  overall_rating NUMERIC(3,1) DEFAULT 0,
  status VARCHAR(40) NOT NULL DEFAULT 'Self Review Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS appraisals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appraisal_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  current_designation VARCHAR(100),
  new_designation VARCHAR(100),
  current_ctc NUMERIC(12,2) DEFAULT 0,
  increment_pct NUMERIC(5,2) DEFAULT 0,
  new_ctc NUMERIC(12,2) DEFAULT 0,
  effective_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS shift_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  designation VARCHAR(100),
  shift_name VARCHAR(150) NOT NULL,
  start_date DATE,
  end_date DATE,
  effective_from DATE,
  reporting_manager VARCHAR(150),
  status VARCHAR(30) NOT NULL DEFAULT 'Active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS holidays (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  holiday_code VARCHAR(40) UNIQUE NOT NULL,
  holiday_name VARCHAR(150) NOT NULL,
  holiday_date DATE NOT NULL,
  holiday_type VARCHAR(60),
  category VARCHAR(60),
  department VARCHAR(100),
  location VARCHAR(100),
  duration VARCHAR(30) DEFAULT 'Full Day',
  status VARCHAR(30) NOT NULL DEFAULT 'Active',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS appraisals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appraisal_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  current_designation VARCHAR(100),
  new_designation VARCHAR(100),
  current_ctc NUMERIC(12,2) DEFAULT 0,
  increment_pct NUMERIC(5,2) DEFAULT 0,
  new_ctc NUMERIC(12,2) DEFAULT 0,
  effective_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS performance_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  review_code VARCHAR(40) UNIQUE NOT NULL,
  cycle_name VARCHAR(150) NOT NULL,
  review_period VARCHAR(60),
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  designation VARCHAR(100),
  reviewer_name VARCHAR(150),
  overall_rating NUMERIC(3,1) DEFAULT 0,
  status VARCHAR(40) NOT NULL DEFAULT 'Self Review Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS appraisals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appraisal_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  current_designation VARCHAR(100),
  new_designation VARCHAR(100),
  current_ctc NUMERIC(12,2) DEFAULT 0,
  increment_pct NUMERIC(5,2) DEFAULT 0,
  new_ctc NUMERIC(12,2) DEFAULT 0,
  effective_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS attendance_corrections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  correction_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  designation VARCHAR(100),
  attendance_date DATE NOT NULL,
  original_check_in VARCHAR(20),
  corrected_check_in VARCHAR(20),
  original_check_out VARCHAR(20),
  corrected_check_out VARCHAR(20),
  correction_type VARCHAR(60),
  reason TEXT,
  approval_status VARCHAR(40) NOT NULL DEFAULT 'Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS appraisals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appraisal_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  current_designation VARCHAR(100),
  new_designation VARCHAR(100),
  current_ctc NUMERIC(12,2) DEFAULT 0,
  increment_pct NUMERIC(5,2) DEFAULT 0,
  new_ctc NUMERIC(12,2) DEFAULT 0,
  effective_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS performance_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  review_code VARCHAR(40) UNIQUE NOT NULL,
  cycle_name VARCHAR(150) NOT NULL,
  review_period VARCHAR(60),
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  designation VARCHAR(100),
  reviewer_name VARCHAR(150),
  overall_rating NUMERIC(3,1) DEFAULT 0,
  status VARCHAR(40) NOT NULL DEFAULT 'Self Review Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS appraisals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appraisal_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  current_designation VARCHAR(100),
  new_designation VARCHAR(100),
  current_ctc NUMERIC(12,2) DEFAULT 0,
  increment_pct NUMERIC(5,2) DEFAULT 0,
  new_ctc NUMERIC(12,2) DEFAULT 0,
  effective_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS leave_policies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  policy_code VARCHAR(40) UNIQUE NOT NULL,
  policy_name VARCHAR(150) NOT NULL,
  leave_type VARCHAR(60) NOT NULL,
  department VARCHAR(100),
  employment_type VARCHAR(50),
  days_per_year INT NOT NULL DEFAULT 12,
  carry_forward VARCHAR(10) NOT NULL DEFAULT 'No',
  status VARCHAR(30) NOT NULL DEFAULT 'Active',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  rules JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS shifts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shift_code VARCHAR(40) UNIQUE NOT NULL,
  shift_name VARCHAR(150) NOT NULL,
  shift_type VARCHAR(50),
  department VARCHAR(100),
  start_time VARCHAR(20),
  end_time VARCHAR(20),
  break_start VARCHAR(20),
  break_end VARCHAR(20),
  total_hours VARCHAR(30),
  grace_minutes INT DEFAULT 15,
  weekly_off VARCHAR(60),
  status VARCHAR(30) NOT NULL DEFAULT 'Active',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS appraisals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appraisal_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  current_designation VARCHAR(100),
  new_designation VARCHAR(100),
  current_ctc NUMERIC(12,2) DEFAULT 0,
  increment_pct NUMERIC(5,2) DEFAULT 0,
  new_ctc NUMERIC(12,2) DEFAULT 0,
  effective_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS performance_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  review_code VARCHAR(40) UNIQUE NOT NULL,
  cycle_name VARCHAR(150) NOT NULL,
  review_period VARCHAR(60),
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  designation VARCHAR(100),
  reviewer_name VARCHAR(150),
  overall_rating NUMERIC(3,1) DEFAULT 0,
  status VARCHAR(40) NOT NULL DEFAULT 'Self Review Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS appraisals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appraisal_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  current_designation VARCHAR(100),
  new_designation VARCHAR(100),
  current_ctc NUMERIC(12,2) DEFAULT 0,
  increment_pct NUMERIC(5,2) DEFAULT 0,
  new_ctc NUMERIC(12,2) DEFAULT 0,
  effective_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS shift_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  designation VARCHAR(100),
  shift_name VARCHAR(150) NOT NULL,
  start_date DATE,
  end_date DATE,
  effective_from DATE,
  reporting_manager VARCHAR(150),
  status VARCHAR(30) NOT NULL DEFAULT 'Active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS holidays (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  holiday_code VARCHAR(40) UNIQUE NOT NULL,
  holiday_name VARCHAR(150) NOT NULL,
  holiday_date DATE NOT NULL,
  holiday_type VARCHAR(60),
  category VARCHAR(60),
  department VARCHAR(100),
  location VARCHAR(100),
  duration VARCHAR(30) DEFAULT 'Full Day',
  status VARCHAR(30) NOT NULL DEFAULT 'Active',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS appraisals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appraisal_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  current_designation VARCHAR(100),
  new_designation VARCHAR(100),
  current_ctc NUMERIC(12,2) DEFAULT 0,
  increment_pct NUMERIC(5,2) DEFAULT 0,
  new_ctc NUMERIC(12,2) DEFAULT 0,
  effective_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS performance_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  review_code VARCHAR(40) UNIQUE NOT NULL,
  cycle_name VARCHAR(150) NOT NULL,
  review_period VARCHAR(60),
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  designation VARCHAR(100),
  reviewer_name VARCHAR(150),
  overall_rating NUMERIC(3,1) DEFAULT 0,
  status VARCHAR(40) NOT NULL DEFAULT 'Self Review Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS appraisals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appraisal_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  current_designation VARCHAR(100),
  new_designation VARCHAR(100),
  current_ctc NUMERIC(12,2) DEFAULT 0,
  increment_pct NUMERIC(5,2) DEFAULT 0,
  new_ctc NUMERIC(12,2) DEFAULT 0,
  effective_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS interviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  interview_code VARCHAR(40) UNIQUE NOT NULL,
  candidate_id VARCHAR(40),
  candidate_name VARCHAR(150) NOT NULL,
  job_position VARCHAR(150),
  interview_round VARCHAR(80),
  interview_date DATE,
  interview_time VARCHAR(30),
  interview_mode VARCHAR(40),
  interviewer_name VARCHAR(150),
  status VARCHAR(40) NOT NULL DEFAULT 'Scheduled',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  feedback JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS onboarding_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  onboarding_code VARCHAR(40) UNIQUE NOT NULL,
  candidate_id VARCHAR(40),
  candidate_name VARCHAR(150) NOT NULL,
  employee_code VARCHAR(40),
  department VARCHAR(100),
  designation VARCHAR(100),
  joining_date DATE,
  status VARCHAR(50) NOT NULL DEFAULT 'In Progress',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  checklist JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS employee_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_code VARCHAR(40) UNIQUE NOT NULL,
  person_id VARCHAR(40),
  person_name VARCHAR(150) NOT NULL,
  category VARCHAR(80) NOT NULL,
  doc_type VARCHAR(100) NOT NULL,
  doc_name VARCHAR(150),
  doc_number VARCHAR(80),
  issue_date DATE,
  expiry_date DATE,
  issued_by VARCHAR(150),
  status VARCHAR(40) NOT NULL DEFAULT 'Submitted',
  file_data TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS manual_attendance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  attendance_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  designation VARCHAR(100),
  attendance_date DATE NOT NULL,
  check_in VARCHAR(20),
  check_out VARCHAR(20),
  attendance_type VARCHAR(40) NOT NULL DEFAULT 'Present',
  work_mode VARCHAR(40),
  total_hours VARCHAR(30),
  approval_status VARCHAR(30) NOT NULL DEFAULT 'Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS appraisals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appraisal_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  current_designation VARCHAR(100),
  new_designation VARCHAR(100),
  current_ctc NUMERIC(12,2) DEFAULT 0,
  increment_pct NUMERIC(5,2) DEFAULT 0,
  new_ctc NUMERIC(12,2) DEFAULT 0,
  effective_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS performance_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  review_code VARCHAR(40) UNIQUE NOT NULL,
  cycle_name VARCHAR(150) NOT NULL,
  review_period VARCHAR(60),
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  designation VARCHAR(100),
  reviewer_name VARCHAR(150),
  overall_rating NUMERIC(3,1) DEFAULT 0,
  status VARCHAR(40) NOT NULL DEFAULT 'Self Review Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS appraisals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appraisal_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  current_designation VARCHAR(100),
  new_designation VARCHAR(100),
  current_ctc NUMERIC(12,2) DEFAULT 0,
  increment_pct NUMERIC(5,2) DEFAULT 0,
  new_ctc NUMERIC(12,2) DEFAULT 0,
  effective_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS leave_policies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  policy_code VARCHAR(40) UNIQUE NOT NULL,
  policy_name VARCHAR(150) NOT NULL,
  leave_type VARCHAR(60) NOT NULL,
  department VARCHAR(100),
  employment_type VARCHAR(50),
  days_per_year INT NOT NULL DEFAULT 12,
  carry_forward VARCHAR(10) NOT NULL DEFAULT 'No',
  status VARCHAR(30) NOT NULL DEFAULT 'Active',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  rules JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS shifts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shift_code VARCHAR(40) UNIQUE NOT NULL,
  shift_name VARCHAR(150) NOT NULL,
  shift_type VARCHAR(50),
  department VARCHAR(100),
  start_time VARCHAR(20),
  end_time VARCHAR(20),
  break_start VARCHAR(20),
  break_end VARCHAR(20),
  total_hours VARCHAR(30),
  grace_minutes INT DEFAULT 15,
  weekly_off VARCHAR(60),
  status VARCHAR(30) NOT NULL DEFAULT 'Active',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS appraisals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appraisal_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  current_designation VARCHAR(100),
  new_designation VARCHAR(100),
  current_ctc NUMERIC(12,2) DEFAULT 0,
  increment_pct NUMERIC(5,2) DEFAULT 0,
  new_ctc NUMERIC(12,2) DEFAULT 0,
  effective_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS performance_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  review_code VARCHAR(40) UNIQUE NOT NULL,
  cycle_name VARCHAR(150) NOT NULL,
  review_period VARCHAR(60),
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  designation VARCHAR(100),
  reviewer_name VARCHAR(150),
  overall_rating NUMERIC(3,1) DEFAULT 0,
  status VARCHAR(40) NOT NULL DEFAULT 'Self Review Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS appraisals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appraisal_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  current_designation VARCHAR(100),
  new_designation VARCHAR(100),
  current_ctc NUMERIC(12,2) DEFAULT 0,
  increment_pct NUMERIC(5,2) DEFAULT 0,
  new_ctc NUMERIC(12,2) DEFAULT 0,
  effective_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS shift_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  designation VARCHAR(100),
  shift_name VARCHAR(150) NOT NULL,
  start_date DATE,
  end_date DATE,
  effective_from DATE,
  reporting_manager VARCHAR(150),
  status VARCHAR(30) NOT NULL DEFAULT 'Active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS holidays (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  holiday_code VARCHAR(40) UNIQUE NOT NULL,
  holiday_name VARCHAR(150) NOT NULL,
  holiday_date DATE NOT NULL,
  holiday_type VARCHAR(60),
  category VARCHAR(60),
  department VARCHAR(100),
  location VARCHAR(100),
  duration VARCHAR(30) DEFAULT 'Full Day',
  status VARCHAR(30) NOT NULL DEFAULT 'Active',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS appraisals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appraisal_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  current_designation VARCHAR(100),
  new_designation VARCHAR(100),
  current_ctc NUMERIC(12,2) DEFAULT 0,
  increment_pct NUMERIC(5,2) DEFAULT 0,
  new_ctc NUMERIC(12,2) DEFAULT 0,
  effective_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS performance_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  review_code VARCHAR(40) UNIQUE NOT NULL,
  cycle_name VARCHAR(150) NOT NULL,
  review_period VARCHAR(60),
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  designation VARCHAR(100),
  reviewer_name VARCHAR(150),
  overall_rating NUMERIC(3,1) DEFAULT 0,
  status VARCHAR(40) NOT NULL DEFAULT 'Self Review Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS appraisals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appraisal_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  current_designation VARCHAR(100),
  new_designation VARCHAR(100),
  current_ctc NUMERIC(12,2) DEFAULT 0,
  increment_pct NUMERIC(5,2) DEFAULT 0,
  new_ctc NUMERIC(12,2) DEFAULT 0,
  effective_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS attendance_corrections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  correction_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  designation VARCHAR(100),
  attendance_date DATE NOT NULL,
  original_check_in VARCHAR(20),
  corrected_check_in VARCHAR(20),
  original_check_out VARCHAR(20),
  corrected_check_out VARCHAR(20),
  correction_type VARCHAR(60),
  reason TEXT,
  approval_status VARCHAR(40) NOT NULL DEFAULT 'Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS appraisals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appraisal_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  current_designation VARCHAR(100),
  new_designation VARCHAR(100),
  current_ctc NUMERIC(12,2) DEFAULT 0,
  increment_pct NUMERIC(5,2) DEFAULT 0,
  new_ctc NUMERIC(12,2) DEFAULT 0,
  effective_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS performance_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  review_code VARCHAR(40) UNIQUE NOT NULL,
  cycle_name VARCHAR(150) NOT NULL,
  review_period VARCHAR(60),
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  designation VARCHAR(100),
  reviewer_name VARCHAR(150),
  overall_rating NUMERIC(3,1) DEFAULT 0,
  status VARCHAR(40) NOT NULL DEFAULT 'Self Review Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS appraisals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appraisal_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  current_designation VARCHAR(100),
  new_designation VARCHAR(100),
  current_ctc NUMERIC(12,2) DEFAULT 0,
  increment_pct NUMERIC(5,2) DEFAULT 0,
  new_ctc NUMERIC(12,2) DEFAULT 0,
  effective_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS leave_policies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  policy_code VARCHAR(40) UNIQUE NOT NULL,
  policy_name VARCHAR(150) NOT NULL,
  leave_type VARCHAR(60) NOT NULL,
  department VARCHAR(100),
  employment_type VARCHAR(50),
  days_per_year INT NOT NULL DEFAULT 12,
  carry_forward VARCHAR(10) NOT NULL DEFAULT 'No',
  status VARCHAR(30) NOT NULL DEFAULT 'Active',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  rules JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS shifts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shift_code VARCHAR(40) UNIQUE NOT NULL,
  shift_name VARCHAR(150) NOT NULL,
  shift_type VARCHAR(50),
  department VARCHAR(100),
  start_time VARCHAR(20),
  end_time VARCHAR(20),
  break_start VARCHAR(20),
  break_end VARCHAR(20),
  total_hours VARCHAR(30),
  grace_minutes INT DEFAULT 15,
  weekly_off VARCHAR(60),
  status VARCHAR(30) NOT NULL DEFAULT 'Active',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS appraisals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appraisal_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  current_designation VARCHAR(100),
  new_designation VARCHAR(100),
  current_ctc NUMERIC(12,2) DEFAULT 0,
  increment_pct NUMERIC(5,2) DEFAULT 0,
  new_ctc NUMERIC(12,2) DEFAULT 0,
  effective_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS performance_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  review_code VARCHAR(40) UNIQUE NOT NULL,
  cycle_name VARCHAR(150) NOT NULL,
  review_period VARCHAR(60),
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  designation VARCHAR(100),
  reviewer_name VARCHAR(150),
  overall_rating NUMERIC(3,1) DEFAULT 0,
  status VARCHAR(40) NOT NULL DEFAULT 'Self Review Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS appraisals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appraisal_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  current_designation VARCHAR(100),
  new_designation VARCHAR(100),
  current_ctc NUMERIC(12,2) DEFAULT 0,
  increment_pct NUMERIC(5,2) DEFAULT 0,
  new_ctc NUMERIC(12,2) DEFAULT 0,
  effective_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS shift_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  designation VARCHAR(100),
  shift_name VARCHAR(150) NOT NULL,
  start_date DATE,
  end_date DATE,
  effective_from DATE,
  reporting_manager VARCHAR(150),
  status VARCHAR(30) NOT NULL DEFAULT 'Active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS holidays (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  holiday_code VARCHAR(40) UNIQUE NOT NULL,
  holiday_name VARCHAR(150) NOT NULL,
  holiday_date DATE NOT NULL,
  holiday_type VARCHAR(60),
  category VARCHAR(60),
  department VARCHAR(100),
  location VARCHAR(100),
  duration VARCHAR(30) DEFAULT 'Full Day',
  status VARCHAR(30) NOT NULL DEFAULT 'Active',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS appraisals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appraisal_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  current_designation VARCHAR(100),
  new_designation VARCHAR(100),
  current_ctc NUMERIC(12,2) DEFAULT 0,
  increment_pct NUMERIC(5,2) DEFAULT 0,
  new_ctc NUMERIC(12,2) DEFAULT 0,
  effective_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS performance_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  review_code VARCHAR(40) UNIQUE NOT NULL,
  cycle_name VARCHAR(150) NOT NULL,
  review_period VARCHAR(60),
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  designation VARCHAR(100),
  reviewer_name VARCHAR(150),
  overall_rating NUMERIC(3,1) DEFAULT 0,
  status VARCHAR(40) NOT NULL DEFAULT 'Self Review Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS appraisals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appraisal_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  current_designation VARCHAR(100),
  new_designation VARCHAR(100),
  current_ctc NUMERIC(12,2) DEFAULT 0,
  increment_pct NUMERIC(5,2) DEFAULT 0,
  new_ctc NUMERIC(12,2) DEFAULT 0,
  effective_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS candidates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  candidate_code VARCHAR(40) UNIQUE NOT NULL,
  full_name VARCHAR(150) NOT NULL,
  email VARCHAR(180) NOT NULL,
  mobile VARCHAR(30),
  applied_job VARCHAR(150),
  stage VARCHAR(50) NOT NULL DEFAULT 'New Application',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS appraisals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appraisal_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  current_designation VARCHAR(100),
  new_designation VARCHAR(100),
  current_ctc NUMERIC(12,2) DEFAULT 0,
  increment_pct NUMERIC(5,2) DEFAULT 0,
  new_ctc NUMERIC(12,2) DEFAULT 0,
  effective_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS performance_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  review_code VARCHAR(40) UNIQUE NOT NULL,
  cycle_name VARCHAR(150) NOT NULL,
  review_period VARCHAR(60),
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  designation VARCHAR(100),
  reviewer_name VARCHAR(150),
  overall_rating NUMERIC(3,1) DEFAULT 0,
  status VARCHAR(40) NOT NULL DEFAULT 'Self Review Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS appraisals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appraisal_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  current_designation VARCHAR(100),
  new_designation VARCHAR(100),
  current_ctc NUMERIC(12,2) DEFAULT 0,
  increment_pct NUMERIC(5,2) DEFAULT 0,
  new_ctc NUMERIC(12,2) DEFAULT 0,
  effective_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS leave_policies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  policy_code VARCHAR(40) UNIQUE NOT NULL,
  policy_name VARCHAR(150) NOT NULL,
  leave_type VARCHAR(60) NOT NULL,
  department VARCHAR(100),
  employment_type VARCHAR(50),
  days_per_year INT NOT NULL DEFAULT 12,
  carry_forward VARCHAR(10) NOT NULL DEFAULT 'No',
  status VARCHAR(30) NOT NULL DEFAULT 'Active',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  rules JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS shifts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shift_code VARCHAR(40) UNIQUE NOT NULL,
  shift_name VARCHAR(150) NOT NULL,
  shift_type VARCHAR(50),
  department VARCHAR(100),
  start_time VARCHAR(20),
  end_time VARCHAR(20),
  break_start VARCHAR(20),
  break_end VARCHAR(20),
  total_hours VARCHAR(30),
  grace_minutes INT DEFAULT 15,
  weekly_off VARCHAR(60),
  status VARCHAR(30) NOT NULL DEFAULT 'Active',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS appraisals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appraisal_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  current_designation VARCHAR(100),
  new_designation VARCHAR(100),
  current_ctc NUMERIC(12,2) DEFAULT 0,
  increment_pct NUMERIC(5,2) DEFAULT 0,
  new_ctc NUMERIC(12,2) DEFAULT 0,
  effective_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS performance_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  review_code VARCHAR(40) UNIQUE NOT NULL,
  cycle_name VARCHAR(150) NOT NULL,
  review_period VARCHAR(60),
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  designation VARCHAR(100),
  reviewer_name VARCHAR(150),
  overall_rating NUMERIC(3,1) DEFAULT 0,
  status VARCHAR(40) NOT NULL DEFAULT 'Self Review Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS appraisals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appraisal_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  current_designation VARCHAR(100),
  new_designation VARCHAR(100),
  current_ctc NUMERIC(12,2) DEFAULT 0,
  increment_pct NUMERIC(5,2) DEFAULT 0,
  new_ctc NUMERIC(12,2) DEFAULT 0,
  effective_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS shift_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  designation VARCHAR(100),
  shift_name VARCHAR(150) NOT NULL,
  start_date DATE,
  end_date DATE,
  effective_from DATE,
  reporting_manager VARCHAR(150),
  status VARCHAR(30) NOT NULL DEFAULT 'Active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS holidays (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  holiday_code VARCHAR(40) UNIQUE NOT NULL,
  holiday_name VARCHAR(150) NOT NULL,
  holiday_date DATE NOT NULL,
  holiday_type VARCHAR(60),
  category VARCHAR(60),
  department VARCHAR(100),
  location VARCHAR(100),
  duration VARCHAR(30) DEFAULT 'Full Day',
  status VARCHAR(30) NOT NULL DEFAULT 'Active',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS appraisals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appraisal_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  current_designation VARCHAR(100),
  new_designation VARCHAR(100),
  current_ctc NUMERIC(12,2) DEFAULT 0,
  increment_pct NUMERIC(5,2) DEFAULT 0,
  new_ctc NUMERIC(12,2) DEFAULT 0,
  effective_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS performance_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  review_code VARCHAR(40) UNIQUE NOT NULL,
  cycle_name VARCHAR(150) NOT NULL,
  review_period VARCHAR(60),
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  designation VARCHAR(100),
  reviewer_name VARCHAR(150),
  overall_rating NUMERIC(3,1) DEFAULT 0,
  status VARCHAR(40) NOT NULL DEFAULT 'Self Review Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS appraisals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appraisal_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  current_designation VARCHAR(100),
  new_designation VARCHAR(100),
  current_ctc NUMERIC(12,2) DEFAULT 0,
  increment_pct NUMERIC(5,2) DEFAULT 0,
  new_ctc NUMERIC(12,2) DEFAULT 0,
  effective_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS attendance_corrections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  correction_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  designation VARCHAR(100),
  attendance_date DATE NOT NULL,
  original_check_in VARCHAR(20),
  corrected_check_in VARCHAR(20),
  original_check_out VARCHAR(20),
  corrected_check_out VARCHAR(20),
  correction_type VARCHAR(60),
  reason TEXT,
  approval_status VARCHAR(40) NOT NULL DEFAULT 'Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS appraisals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appraisal_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  current_designation VARCHAR(100),
  new_designation VARCHAR(100),
  current_ctc NUMERIC(12,2) DEFAULT 0,
  increment_pct NUMERIC(5,2) DEFAULT 0,
  new_ctc NUMERIC(12,2) DEFAULT 0,
  effective_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS performance_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  review_code VARCHAR(40) UNIQUE NOT NULL,
  cycle_name VARCHAR(150) NOT NULL,
  review_period VARCHAR(60),
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  designation VARCHAR(100),
  reviewer_name VARCHAR(150),
  overall_rating NUMERIC(3,1) DEFAULT 0,
  status VARCHAR(40) NOT NULL DEFAULT 'Self Review Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS appraisals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appraisal_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  current_designation VARCHAR(100),
  new_designation VARCHAR(100),
  current_ctc NUMERIC(12,2) DEFAULT 0,
  increment_pct NUMERIC(5,2) DEFAULT 0,
  new_ctc NUMERIC(12,2) DEFAULT 0,
  effective_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS leave_policies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  policy_code VARCHAR(40) UNIQUE NOT NULL,
  policy_name VARCHAR(150) NOT NULL,
  leave_type VARCHAR(60) NOT NULL,
  department VARCHAR(100),
  employment_type VARCHAR(50),
  days_per_year INT NOT NULL DEFAULT 12,
  carry_forward VARCHAR(10) NOT NULL DEFAULT 'No',
  status VARCHAR(30) NOT NULL DEFAULT 'Active',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  rules JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS shifts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shift_code VARCHAR(40) UNIQUE NOT NULL,
  shift_name VARCHAR(150) NOT NULL,
  shift_type VARCHAR(50),
  department VARCHAR(100),
  start_time VARCHAR(20),
  end_time VARCHAR(20),
  break_start VARCHAR(20),
  break_end VARCHAR(20),
  total_hours VARCHAR(30),
  grace_minutes INT DEFAULT 15,
  weekly_off VARCHAR(60),
  status VARCHAR(30) NOT NULL DEFAULT 'Active',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS appraisals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appraisal_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  current_designation VARCHAR(100),
  new_designation VARCHAR(100),
  current_ctc NUMERIC(12,2) DEFAULT 0,
  increment_pct NUMERIC(5,2) DEFAULT 0,
  new_ctc NUMERIC(12,2) DEFAULT 0,
  effective_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS performance_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  review_code VARCHAR(40) UNIQUE NOT NULL,
  cycle_name VARCHAR(150) NOT NULL,
  review_period VARCHAR(60),
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  designation VARCHAR(100),
  reviewer_name VARCHAR(150),
  overall_rating NUMERIC(3,1) DEFAULT 0,
  status VARCHAR(40) NOT NULL DEFAULT 'Self Review Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS appraisals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appraisal_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  current_designation VARCHAR(100),
  new_designation VARCHAR(100),
  current_ctc NUMERIC(12,2) DEFAULT 0,
  increment_pct NUMERIC(5,2) DEFAULT 0,
  new_ctc NUMERIC(12,2) DEFAULT 0,
  effective_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS shift_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  designation VARCHAR(100),
  shift_name VARCHAR(150) NOT NULL,
  start_date DATE,
  end_date DATE,
  effective_from DATE,
  reporting_manager VARCHAR(150),
  status VARCHAR(30) NOT NULL DEFAULT 'Active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS holidays (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  holiday_code VARCHAR(40) UNIQUE NOT NULL,
  holiday_name VARCHAR(150) NOT NULL,
  holiday_date DATE NOT NULL,
  holiday_type VARCHAR(60),
  category VARCHAR(60),
  department VARCHAR(100),
  location VARCHAR(100),
  duration VARCHAR(30) DEFAULT 'Full Day',
  status VARCHAR(30) NOT NULL DEFAULT 'Active',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS appraisals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appraisal_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  current_designation VARCHAR(100),
  new_designation VARCHAR(100),
  current_ctc NUMERIC(12,2) DEFAULT 0,
  increment_pct NUMERIC(5,2) DEFAULT 0,
  new_ctc NUMERIC(12,2) DEFAULT 0,
  effective_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS performance_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  review_code VARCHAR(40) UNIQUE NOT NULL,
  cycle_name VARCHAR(150) NOT NULL,
  review_period VARCHAR(60),
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  designation VARCHAR(100),
  reviewer_name VARCHAR(150),
  overall_rating NUMERIC(3,1) DEFAULT 0,
  status VARCHAR(40) NOT NULL DEFAULT 'Self Review Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS appraisals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appraisal_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  current_designation VARCHAR(100),
  new_designation VARCHAR(100),
  current_ctc NUMERIC(12,2) DEFAULT 0,
  increment_pct NUMERIC(5,2) DEFAULT 0,
  new_ctc NUMERIC(12,2) DEFAULT 0,
  effective_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS interviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  interview_code VARCHAR(40) UNIQUE NOT NULL,
  candidate_id VARCHAR(40),
  candidate_name VARCHAR(150) NOT NULL,
  job_position VARCHAR(150),
  interview_round VARCHAR(80),
  interview_date DATE,
  interview_time VARCHAR(30),
  interview_mode VARCHAR(40),
  interviewer_name VARCHAR(150),
  status VARCHAR(40) NOT NULL DEFAULT 'Scheduled',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  feedback JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS onboarding_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  onboarding_code VARCHAR(40) UNIQUE NOT NULL,
  candidate_id VARCHAR(40),
  candidate_name VARCHAR(150) NOT NULL,
  employee_code VARCHAR(40),
  department VARCHAR(100),
  designation VARCHAR(100),
  joining_date DATE,
  status VARCHAR(50) NOT NULL DEFAULT 'In Progress',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  checklist JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS employee_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_code VARCHAR(40) UNIQUE NOT NULL,
  person_id VARCHAR(40),
  person_name VARCHAR(150) NOT NULL,
  category VARCHAR(80) NOT NULL,
  doc_type VARCHAR(100) NOT NULL,
  doc_name VARCHAR(150),
  doc_number VARCHAR(80),
  issue_date DATE,
  expiry_date DATE,
  issued_by VARCHAR(150),
  status VARCHAR(40) NOT NULL DEFAULT 'Submitted',
  file_data TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS manual_attendance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  attendance_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  designation VARCHAR(100),
  attendance_date DATE NOT NULL,
  check_in VARCHAR(20),
  check_out VARCHAR(20),
  attendance_type VARCHAR(40) NOT NULL DEFAULT 'Present',
  work_mode VARCHAR(40),
  total_hours VARCHAR(30),
  approval_status VARCHAR(30) NOT NULL DEFAULT 'Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS appraisals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appraisal_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  current_designation VARCHAR(100),
  new_designation VARCHAR(100),
  current_ctc NUMERIC(12,2) DEFAULT 0,
  increment_pct NUMERIC(5,2) DEFAULT 0,
  new_ctc NUMERIC(12,2) DEFAULT 0,
  effective_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS performance_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  review_code VARCHAR(40) UNIQUE NOT NULL,
  cycle_name VARCHAR(150) NOT NULL,
  review_period VARCHAR(60),
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  designation VARCHAR(100),
  reviewer_name VARCHAR(150),
  overall_rating NUMERIC(3,1) DEFAULT 0,
  status VARCHAR(40) NOT NULL DEFAULT 'Self Review Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS appraisals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appraisal_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  current_designation VARCHAR(100),
  new_designation VARCHAR(100),
  current_ctc NUMERIC(12,2) DEFAULT 0,
  increment_pct NUMERIC(5,2) DEFAULT 0,
  new_ctc NUMERIC(12,2) DEFAULT 0,
  effective_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS leave_policies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  policy_code VARCHAR(40) UNIQUE NOT NULL,
  policy_name VARCHAR(150) NOT NULL,
  leave_type VARCHAR(60) NOT NULL,
  department VARCHAR(100),
  employment_type VARCHAR(50),
  days_per_year INT NOT NULL DEFAULT 12,
  carry_forward VARCHAR(10) NOT NULL DEFAULT 'No',
  status VARCHAR(30) NOT NULL DEFAULT 'Active',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  rules JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS shifts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shift_code VARCHAR(40) UNIQUE NOT NULL,
  shift_name VARCHAR(150) NOT NULL,
  shift_type VARCHAR(50),
  department VARCHAR(100),
  start_time VARCHAR(20),
  end_time VARCHAR(20),
  break_start VARCHAR(20),
  break_end VARCHAR(20),
  total_hours VARCHAR(30),
  grace_minutes INT DEFAULT 15,
  weekly_off VARCHAR(60),
  status VARCHAR(30) NOT NULL DEFAULT 'Active',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS appraisals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appraisal_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  current_designation VARCHAR(100),
  new_designation VARCHAR(100),
  current_ctc NUMERIC(12,2) DEFAULT 0,
  increment_pct NUMERIC(5,2) DEFAULT 0,
  new_ctc NUMERIC(12,2) DEFAULT 0,
  effective_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS performance_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  review_code VARCHAR(40) UNIQUE NOT NULL,
  cycle_name VARCHAR(150) NOT NULL,
  review_period VARCHAR(60),
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  designation VARCHAR(100),
  reviewer_name VARCHAR(150),
  overall_rating NUMERIC(3,1) DEFAULT 0,
  status VARCHAR(40) NOT NULL DEFAULT 'Self Review Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS appraisals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appraisal_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  current_designation VARCHAR(100),
  new_designation VARCHAR(100),
  current_ctc NUMERIC(12,2) DEFAULT 0,
  increment_pct NUMERIC(5,2) DEFAULT 0,
  new_ctc NUMERIC(12,2) DEFAULT 0,
  effective_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS shift_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  designation VARCHAR(100),
  shift_name VARCHAR(150) NOT NULL,
  start_date DATE,
  end_date DATE,
  effective_from DATE,
  reporting_manager VARCHAR(150),
  status VARCHAR(30) NOT NULL DEFAULT 'Active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS holidays (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  holiday_code VARCHAR(40) UNIQUE NOT NULL,
  holiday_name VARCHAR(150) NOT NULL,
  holiday_date DATE NOT NULL,
  holiday_type VARCHAR(60),
  category VARCHAR(60),
  department VARCHAR(100),
  location VARCHAR(100),
  duration VARCHAR(30) DEFAULT 'Full Day',
  status VARCHAR(30) NOT NULL DEFAULT 'Active',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS appraisals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appraisal_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  current_designation VARCHAR(100),
  new_designation VARCHAR(100),
  current_ctc NUMERIC(12,2) DEFAULT 0,
  increment_pct NUMERIC(5,2) DEFAULT 0,
  new_ctc NUMERIC(12,2) DEFAULT 0,
  effective_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS performance_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  review_code VARCHAR(40) UNIQUE NOT NULL,
  cycle_name VARCHAR(150) NOT NULL,
  review_period VARCHAR(60),
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  designation VARCHAR(100),
  reviewer_name VARCHAR(150),
  overall_rating NUMERIC(3,1) DEFAULT 0,
  status VARCHAR(40) NOT NULL DEFAULT 'Self Review Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS appraisals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appraisal_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  current_designation VARCHAR(100),
  new_designation VARCHAR(100),
  current_ctc NUMERIC(12,2) DEFAULT 0,
  increment_pct NUMERIC(5,2) DEFAULT 0,
  new_ctc NUMERIC(12,2) DEFAULT 0,
  effective_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS attendance_corrections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  correction_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  designation VARCHAR(100),
  attendance_date DATE NOT NULL,
  original_check_in VARCHAR(20),
  corrected_check_in VARCHAR(20),
  original_check_out VARCHAR(20),
  corrected_check_out VARCHAR(20),
  correction_type VARCHAR(60),
  reason TEXT,
  approval_status VARCHAR(40) NOT NULL DEFAULT 'Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS appraisals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appraisal_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  current_designation VARCHAR(100),
  new_designation VARCHAR(100),
  current_ctc NUMERIC(12,2) DEFAULT 0,
  increment_pct NUMERIC(5,2) DEFAULT 0,
  new_ctc NUMERIC(12,2) DEFAULT 0,
  effective_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS performance_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  review_code VARCHAR(40) UNIQUE NOT NULL,
  cycle_name VARCHAR(150) NOT NULL,
  review_period VARCHAR(60),
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  designation VARCHAR(100),
  reviewer_name VARCHAR(150),
  overall_rating NUMERIC(3,1) DEFAULT 0,
  status VARCHAR(40) NOT NULL DEFAULT 'Self Review Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS appraisals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appraisal_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  current_designation VARCHAR(100),
  new_designation VARCHAR(100),
  current_ctc NUMERIC(12,2) DEFAULT 0,
  increment_pct NUMERIC(5,2) DEFAULT 0,
  new_ctc NUMERIC(12,2) DEFAULT 0,
  effective_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS leave_policies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  policy_code VARCHAR(40) UNIQUE NOT NULL,
  policy_name VARCHAR(150) NOT NULL,
  leave_type VARCHAR(60) NOT NULL,
  department VARCHAR(100),
  employment_type VARCHAR(50),
  days_per_year INT NOT NULL DEFAULT 12,
  carry_forward VARCHAR(10) NOT NULL DEFAULT 'No',
  status VARCHAR(30) NOT NULL DEFAULT 'Active',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  rules JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS shifts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shift_code VARCHAR(40) UNIQUE NOT NULL,
  shift_name VARCHAR(150) NOT NULL,
  shift_type VARCHAR(50),
  department VARCHAR(100),
  start_time VARCHAR(20),
  end_time VARCHAR(20),
  break_start VARCHAR(20),
  break_end VARCHAR(20),
  total_hours VARCHAR(30),
  grace_minutes INT DEFAULT 15,
  weekly_off VARCHAR(60),
  status VARCHAR(30) NOT NULL DEFAULT 'Active',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS appraisals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appraisal_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  current_designation VARCHAR(100),
  new_designation VARCHAR(100),
  current_ctc NUMERIC(12,2) DEFAULT 0,
  increment_pct NUMERIC(5,2) DEFAULT 0,
  new_ctc NUMERIC(12,2) DEFAULT 0,
  effective_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS performance_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  review_code VARCHAR(40) UNIQUE NOT NULL,
  cycle_name VARCHAR(150) NOT NULL,
  review_period VARCHAR(60),
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  designation VARCHAR(100),
  reviewer_name VARCHAR(150),
  overall_rating NUMERIC(3,1) DEFAULT 0,
  status VARCHAR(40) NOT NULL DEFAULT 'Self Review Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS appraisals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appraisal_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  current_designation VARCHAR(100),
  new_designation VARCHAR(100),
  current_ctc NUMERIC(12,2) DEFAULT 0,
  increment_pct NUMERIC(5,2) DEFAULT 0,
  new_ctc NUMERIC(12,2) DEFAULT 0,
  effective_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS shift_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  designation VARCHAR(100),
  shift_name VARCHAR(150) NOT NULL,
  start_date DATE,
  end_date DATE,
  effective_from DATE,
  reporting_manager VARCHAR(150),
  status VARCHAR(30) NOT NULL DEFAULT 'Active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS holidays (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  holiday_code VARCHAR(40) UNIQUE NOT NULL,
  holiday_name VARCHAR(150) NOT NULL,
  holiday_date DATE NOT NULL,
  holiday_type VARCHAR(60),
  category VARCHAR(60),
  department VARCHAR(100),
  location VARCHAR(100),
  duration VARCHAR(30) DEFAULT 'Full Day',
  status VARCHAR(30) NOT NULL DEFAULT 'Active',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS appraisals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appraisal_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  current_designation VARCHAR(100),
  new_designation VARCHAR(100),
  current_ctc NUMERIC(12,2) DEFAULT 0,
  increment_pct NUMERIC(5,2) DEFAULT 0,
  new_ctc NUMERIC(12,2) DEFAULT 0,
  effective_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS performance_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  review_code VARCHAR(40) UNIQUE NOT NULL,
  cycle_name VARCHAR(150) NOT NULL,
  review_period VARCHAR(60),
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  designation VARCHAR(100),
  reviewer_name VARCHAR(150),
  overall_rating NUMERIC(3,1) DEFAULT 0,
  status VARCHAR(40) NOT NULL DEFAULT 'Self Review Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS appraisals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appraisal_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(40),
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  current_designation VARCHAR(100),
  new_designation VARCHAR(100),
  current_ctc NUMERIC(12,2) DEFAULT 0,
  increment_pct NUMERIC(5,2) DEFAULT 0,
  new_ctc NUMERIC(12,2) DEFAULT 0,
  effective_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'Pending',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  department VARCHAR(100),
  start_date DATE,
  end_date DATE,
  duration VARCHAR(40),
  status VARCHAR(30) NOT NULL DEFAULT 'Upcoming',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Normal',
  target_audience VARCHAR(80) NOT NULL DEFAULT 'All Employees',
  department VARCHAR(100),
  publish_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(30) NOT NULL DEFAULT 'Published',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


CREATE TABLE IF NOT EXISTS resignations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  resignation_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(50) NOT NULL,
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  designation VARCHAR(100),
  resignation_date DATE NOT NULL DEFAULT CURRENT_DATE,
  last_working_day DATE NOT NULL,
  notice_period_days INTEGER NOT NULL DEFAULT 60,
  reason VARCHAR(120) NOT NULL,
  handover_to VARCHAR(150),
  status VARCHAR(40) NOT NULL DEFAULT 'Pending Approval',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


CREATE TABLE IF NOT EXISTS exit_clearances (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clearance_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(50) NOT NULL,
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  designation VARCHAR(100),
  last_working_day DATE NOT NULL,
  it_clearance VARCHAR(40) NOT NULL DEFAULT 'Pending',
  asset_clearance VARCHAR(40) NOT NULL DEFAULT 'Pending',
  finance_clearance VARCHAR(40) NOT NULL DEFAULT 'Pending',
  hr_clearance VARCHAR(40) NOT NULL DEFAULT 'Pending',
  relieving_letter_status VARCHAR(40) NOT NULL DEFAULT 'Not Issued',
  status VARCHAR(40) NOT NULL DEFAULT 'In Progress',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


CREATE TABLE IF NOT EXISTS hr_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  report_type VARCHAR(80) NOT NULL,
  department VARCHAR(100) NOT NULL DEFAULT 'All Departments',
  period VARCHAR(60) NOT NULL,
  format VARCHAR(30) NOT NULL DEFAULT 'PDF',
  generated_by VARCHAR(150),
  status VARCHAR(30) NOT NULL DEFAULT 'Ready',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


CREATE TABLE IF NOT EXISTS account_settings (
  id INTEGER PRIMARY KEY DEFAULT 1,
  full_name VARCHAR(150) NOT NULL DEFAULT 'HR Manager',
  email VARCHAR(150) NOT NULL DEFAULT 'hr@company.com',
  phone VARCHAR(40) DEFAULT '',
  designation VARCHAR(100) DEFAULT 'HR Manager',
  department VARCHAR(100) DEFAULT 'Human Resources',
  timezone VARCHAR(80) DEFAULT 'Asia/Kolkata (IST)',
  work_location VARCHAR(120) DEFAULT 'Jaipur HQ',
  two_factor_enabled BOOLEAN NOT NULL DEFAULT false,
  email_notifications BOOLEAN NOT NULL DEFAULT true,
  slack_notifications BOOLEAN NOT NULL DEFAULT true,
  leave_alerts BOOLEAN NOT NULL DEFAULT true,
  password_updated_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


CREATE TABLE IF NOT EXISTS profile_edit_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_code VARCHAR(40) UNIQUE NOT NULL,
  employee_code VARCHAR(50) NOT NULL,
  employee_name VARCHAR(150) NOT NULL,
  field_name VARCHAR(100) NOT NULL,
  current_value TEXT,
  requested_value TEXT NOT NULL,
  reason TEXT,
  status VARCHAR(30) NOT NULL DEFAULT 'Pending HR Review',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


CREATE TABLE IF NOT EXISTS attendance_corrections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(50) NOT NULL,
  employee_name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  designation VARCHAR(100),
  attendance_date DATE NOT NULL,
  attendance_status VARCHAR(50),
  current_check_in VARCHAR(30),
  correct_check_in VARCHAR(30),
  current_check_out VARCHAR(30),
  correct_check_out VARCHAR(30),
  correction_type VARCHAR(80) NOT NULL,
  reason TEXT,
  supporting_doc TEXT,
  status VARCHAR(40) NOT NULL DEFAULT 'Pending HR Review',
  hr_remarks TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


CREATE TABLE IF NOT EXISTS tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_code VARCHAR(40) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  project_name VARCHAR(150) NOT NULL,
  assigned_to_id VARCHAR(50) NOT NULL,
  assigned_to_name VARCHAR(150) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Medium',
  due_date DATE,
  status VARCHAR(40) NOT NULL DEFAULT 'To Do',
  progress_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_code VARCHAR(40) UNIQUE NOT NULL,
  project_name VARCHAR(200) NOT NULL,
  client_name VARCHAR(150),
  project_manager VARCHAR(150),
  tech_stack VARCHAR(200),
  start_date DATE,
  deadline DATE,
  status VARCHAR(40) NOT NULL DEFAULT 'Active',
  team_members JSONB NOT NULL DEFAULT '[]'::jsonb,
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


CREATE TABLE IF NOT EXISTS timesheets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  timesheet_code VARCHAR(40) UNIQUE NOT NULL,
  employee_id VARCHAR(50) NOT NULL,
  employee_name VARCHAR(150) NOT NULL,
  project_code VARCHAR(40),
  project_name VARCHAR(200) NOT NULL,
  task_title VARCHAR(200) NOT NULL,
  work_date DATE NOT NULL DEFAULT CURRENT_DATE,
  hours_worked NUMERIC(5,2) NOT NULL DEFAULT 0,
  work_summary TEXT,
  status VARCHAR(30) NOT NULL DEFAULT 'Submitted',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


CREATE TABLE IF NOT EXISTS training_enrollments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  enrollment_code VARCHAR(40) UNIQUE NOT NULL,
  training_id VARCHAR(50) NOT NULL,
  training_title VARCHAR(200) NOT NULL,
  category VARCHAR(80),
  trainer_name VARCHAR(150),
  training_mode VARCHAR(40),
  start_date DATE,
  employee_id VARCHAR(50) NOT NULL,
  employee_name VARCHAR(150) NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'Enrolled',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
