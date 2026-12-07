import { useState } from 'react';
import {
  Activity, ArrowRight, ArrowUpRight, CalendarCheck, ChevronDown, Code2,
  Network, UsersRound, WalletCards,
} from 'lucide-react';
import { employeeApi } from '../api/hrmsApi';
import workspacePhoto from '../assets/workspace-team.jpg';
import StatusAlert from './StatusAlert';

const modules = [
  {
    id: 'employees',
    icon: UsersRound,
    title: 'Employees',
    description: 'Find employee records and register new team members.',
    action: 'Manage employees',
  },
  {
    id: 'attendance',
    icon: CalendarCheck,
    title: 'Attendance',
    description: 'Record daily shifts and check monthly attendance.',
    action: 'Open attendance',
  },
  {
    id: 'payroll',
    icon: WalletCards,
    title: 'Payroll',
    description: 'Set up salaries, run payroll, and review payslips.',
    action: 'Open payroll',
  },
];

const endpoints = [
  ['Employees', 'GET', '/v1/user/api/', 'Check service availability'],
  ['Employees', 'POST', '/v1/user/api/addemp', 'Register an employee'],
  ['Employees', 'POST', '/v1/user/api/login', 'Check employee login'],
  ['Employees', 'GET', '/v1/user/api/findbyid/{empid}', 'Find an employee'],
  ['Attendance', 'POST', '/v1/user/api/attendance/markattendance', 'Record daily attendance'],
  ['Attendance', 'GET', '/v1/user/api/attendance/employee/{empId}/monthly', 'View monthly attendance'],
  ['Payroll', 'POST', '/api/payroll/structure', 'Save salary structure'],
  ['Payroll', 'GET', '/api/payroll/structure/{employeeId}', 'View salary structure'],
  ['Payroll', 'POST', '/api/payroll/calculate', 'Calculate pay using manual days'],
  ['Payroll', 'POST', '/api/payroll/calculate-from-attendance', 'Calculate pay using attendance'],
  ['Payroll', 'GET', '/api/payroll/history/{employeeId}', 'View payroll history'],
];

export default function DashboardPage({ activeEmployee, onNavigate }) {
  const [ping, setPing] = useState({ status: 'idle' });

  const testGateway = async () => {
    setPing({ status: 'loading' });
    try {
      await employeeApi.getWelcomeMessage();
      setPing({ status: 'success' });
    } catch (error) {
      setPing({ status: 'error', detail: error.message || 'Check the gateway URL and try again.' });
    }
  };

  return (
    <div className="page-stack">
      <section className="overview-hero" aria-labelledby="hero-title">
        <img src={workspacePhoto} alt="" className="hero-image" />
        <div className="hero-content">
          <h2 id="hero-title">{activeEmployee ? activeEmployee.empName : 'Select an employee'}</h2>
          <p>
            {activeEmployee
              ? `Employee #${activeEmployee.empId} is selected for attendance and payroll.`
              : 'Choose an employee to prefill their ID in attendance and payroll.'}
          </p>
          <button type="button" className="btn hero-button" onClick={() => onNavigate('employees')}>
            {activeEmployee ? 'Open employees' : 'Find an employee'} <ArrowRight size={17} aria-hidden="true" />
          </button>
        </div>
      </section>

      <section aria-labelledby="modules-title">
        <h2 id="modules-title" className="section-heading">HR modules</h2>
        <div className="module-grid">
          {modules.map(({ id, icon: Icon, title, description, action }) => (
            <button type="button" className={`module-card module-${id}`} key={id} onClick={() => onNavigate(id)}>
              <span className="module-icon"><Icon size={22} aria-hidden="true" /></span>
              <ArrowUpRight size={18} className="module-arrow" aria-hidden="true" />
              <strong>{title}</strong>
              <span className="module-description">{description}</span>
              <span className="module-action">{action} <ArrowRight size={15} aria-hidden="true" /></span>
            </button>
          ))}
        </div>
      </section>

      <section className="card system-card" aria-labelledby="gateway-title">
        <div className="card-header">
          <div className="section-label">
            <span className="module-icon system-icon"><Network size={20} aria-hidden="true" /></span>
            <div>
              <h2 id="gateway-title" className="card-title">API gateway</h2>
              <p className="card-subtitle">Check access to the employee and attendance service.</p>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={testGateway}
            disabled={ping.status === 'loading'}
          >
            <Activity size={16} aria-hidden="true" /> {ping.status === 'loading' ? 'Checking…' : 'Check connection'}
          </button>
        </div>
        {ping.status === 'success' && (
          <StatusAlert type="success" message="The employee and attendance service is reachable." />
        )}
        {ping.status === 'error' && (
          <StatusAlert type="error" message="Could not reach the service through the gateway." detail={ping.detail} />
        )}
        <details className="api-reference">
          <summary>
            <Code2 size={17} aria-hidden="true" /> API reference
            <ChevronDown size={16} className="details-chevron" aria-hidden="true" />
          </summary>
          <div className="reference-body">
            <p className="card-subtitle">
              Default ports: gateway 8080, attendance 8081, payroll 8082, and Eureka 8761.
            </p>
            <div className="table-wrap" tabIndex={0} role="region" aria-label="API endpoints">
              <table>
                <thead>
                  <tr><th scope="col">Module</th><th scope="col">Method</th><th scope="col">Endpoint</th><th scope="col">Action</th></tr>
                </thead>
                <tbody>
                  {endpoints.map(([module, method, path, action]) => (
                    <tr key={`${method} ${path}`}>
                      <td>{module}</td>
                      <td><span className={`badge badge-${method === 'GET' ? 'success' : 'primary'}`}>{method}</span></td>
                      <td className="mono">{path}</td>
                      <td>{action}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </details>
      </section>
    </div>
  );
}
