import { useEffect, useRef, useState } from 'react';
import {
  Building2, CalendarCheck, ChevronRight, CircleUserRound, LayoutDashboard,
  Settings2, UsersRound, WalletCards, X,
} from 'lucide-react';
import { getApiBaseUrl, setApiBaseUrl } from './api/hrmsApi';
import DashboardPage from './components/DashboardPage';
import EmployeePage from './components/EmployeePage';
import AttendancePage from './components/AttendancePage';
import PayrollPage from './components/PayrollPage';

const pages = [
  {
    id: 'dashboard',
    label: 'Overview',
    title: 'Workforce overview',
    description: 'Manage employee records, attendance, and payroll in one place.',
    icon: LayoutDashboard,
  },
  {
    id: 'employees',
    label: 'Employees',
    title: 'Employees',
    description: 'Find employee records, register new team members, and check employee access.',
    icon: UsersRound,
  },
  {
    id: 'attendance',
    label: 'Attendance',
    title: 'Attendance',
    description: 'Record daily shifts and review monthly attendance by employee.',
    icon: CalendarCheck,
  },
  {
    id: 'payroll',
    label: 'Payroll',
    title: 'Payroll',
    description: 'Manage salary structures, calculate monthly pay, and review payslips.',
    icon: WalletCards,
  },
];

const dateFormat = new Intl.DateTimeFormat('en-IN', {
  weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
});

function EmployeeContext({ employee, onClear }) {
  return (
    <div className="employee-context">
      <CircleUserRound size={21} aria-hidden="true" />
      <div className="employee-context-text">
        <span>Active employee</span>
        <strong>{employee.empName}</strong>
        <small>#{employee.empId}{employee.designation && ` · ${employee.designation}`}</small>
      </div>
      <button type="button" className="icon-button" aria-label="Clear active employee" onClick={onClear}>
        <X size={15} />
      </button>
    </div>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [activeEmployee, setActiveEmployee] = useState(null);
  const [gatewayUrl, setGatewayUrl] = useState(getApiBaseUrl);
  const settings = useRef(null);
  const heading = useRef(null);
  const focusPage = useRef(false);
  const currentPage = pages.find((page) => page.id === activeTab);
  const CurrentIcon = currentPage.icon;

  useEffect(() => {
    if (!focusPage.current) return;
    focusPage.current = false;
    heading.current?.focus({ preventScroll: true });
  }, [activeTab]);

  const navigate = (page) => {
    if (page === activeTab) return;
    focusPage.current = true;
    setActiveTab(page);
    window.scrollTo(0, 0);
  };

  const openSettings = () => {
    setGatewayUrl(getApiBaseUrl());
    settings.current.showModal();
  };

  const saveGateway = (value) => {
    setGatewayUrl(setApiBaseUrl(value));
    settings.current.close();
  };

  return (
    <div className="app-shell">
      <a className="skip-link" href="#page-heading">Skip to content</a>
      <aside className="sidebar">
        <button className="brand" type="button" onClick={() => navigate('dashboard')}>
          <span className="brand-icon"><Building2 size={21} aria-hidden="true" /></span>
          <span className="brand-text"><strong>HRMS</strong><small>People operations</small></span>
        </button>
        <nav className="nav-list" aria-label="Main navigation">
          {pages.map(({ id, label, icon: Icon }) => (
            <button
              className="nav-item"
              type="button"
              key={id}
              aria-current={activeTab === id ? 'page' : undefined}
              onClick={() => navigate(id)}
            >
              <Icon size={19} aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-footer">
          {activeEmployee ? (
            <EmployeeContext employee={activeEmployee} onClear={() => setActiveEmployee(null)} />
          ) : (
            <button type="button" className="employee-context employee-context-empty" onClick={() => navigate('employees')}>
              <CircleUserRound size={21} aria-hidden="true" />
              <span className="employee-context-text">
                <strong>No employee selected</strong>
                <small>Open Employees</small>
              </span>
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          )}
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="breadcrumb">
            <span className="breadcrumb-root">Workspace</span>
            <ChevronRight className="breadcrumb-divider" size={14} aria-hidden="true" />
            <CurrentIcon size={16} aria-hidden="true" />
            <strong>{currentPage.label}</strong>
          </div>
          <button type="button" className="btn btn-secondary settings-button" onClick={openSettings}>
            <Settings2 size={16} aria-hidden="true" /> Gateway settings
          </button>
        </header>

        <main className="content">
          <div className="page-header">
            <div>
              <h1 id="page-heading" tabIndex={-1} ref={heading}>{currentPage.title}</h1>
              <p>{currentPage.description}</p>
            </div>
            {activeTab === 'dashboard' && <span className="page-date">{dateFormat.format(new Date())}</span>}
          </div>

          {activeEmployee && (
            <div className="mobile-employee-context">
              <EmployeeContext employee={activeEmployee} onClear={() => setActiveEmployee(null)} />
            </div>
          )}

          {activeTab === 'dashboard' && (
            <DashboardPage activeEmployee={activeEmployee} onNavigate={navigate} />
          )}
          {activeTab === 'employees' && (
            <EmployeePage activeEmployee={activeEmployee} onSelectEmployee={setActiveEmployee} />
          )}
          {activeTab === 'attendance' && <AttendancePage activeEmployee={activeEmployee} />}
          {activeTab === 'payroll' && <PayrollPage activeEmployee={activeEmployee} />}
        </main>
      </div>

      <dialog className="settings-dialog" ref={settings} aria-labelledby="settings-title">
        <div className="card-header">
          <div>
            <h2 className="card-title" id="settings-title">Gateway settings</h2>
            <p className="card-subtitle">
              Leave the URL blank to use the Vite proxy at <code>http://localhost:8080</code>.
            </p>
          </div>
          <button type="button" className="icon-button" aria-label="Close gateway settings" onClick={() => settings.current.close()}>
            <X size={18} />
          </button>
        </div>
        <form onSubmit={(event) => {
          event.preventDefault();
          saveGateway(gatewayUrl);
        }}>
          <div className="field">
            <label htmlFor="gateway-url">API gateway base URL</label>
            <input
              id="gateway-url"
              type="text"
              inputMode="url"
              placeholder="http://localhost:8080"
              value={gatewayUrl}
              onChange={(event) => setGatewayUrl(event.target.value)}
            />
          </div>
          <div className="form-actions settings-actions">
            <button type="button" className="btn btn-secondary" onClick={() => saveGateway('')}>Reset to proxy</button>
            <button type="submit" className="btn btn-primary">Save settings</button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
