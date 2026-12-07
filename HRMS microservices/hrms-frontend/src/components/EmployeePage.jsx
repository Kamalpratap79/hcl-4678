import { useState } from 'react';
import { LogIn, Search, UserCheck, UserPlus } from 'lucide-react';
import { employeeApi } from '../api/hrmsApi';
import StatusAlert from './StatusAlert';

export default function EmployeePage({ activeEmployee, onSelectEmployee }) {
  // Add Employee form state
  const [newEmp, setNewEmp] = useState({
    empId: '',
    empName: '',
    designation: '',
    stack: '',
    email: '',
    password: '',
  });
  const [addStatus, setAddStatus] = useState(null);
  const [addLoading, setAddLoading] = useState(false);

  // Find employee state
  const [searchId, setSearchId] = useState(activeEmployee?.empId ? String(activeEmployee.empId) : '');
  const [foundEmployee, setFoundEmployee] = useState(null);
  const [searchStatus, setSearchStatus] = useState(null);
  const [searchLoading, setSearchLoading] = useState(false);

  // Login state
  const [loginForm, setLoginForm] = useState({ empid: '', password: '' });
  const [loginStatus, setLoginStatus] = useState(null);
  const [loginLoading, setLoginLoading] = useState(false);

  const handleAddEmployee = async (e) => {
    e.preventDefault();
    setAddLoading(true);
    setAddStatus(null);
    try {
      const res = await employeeApi.addEmployee(newEmp);
      setAddStatus({
        type: 'success',
        message: typeof res === 'string' && res ? res : 'Employee added successfully',
      });
      onSelectEmployee({
        empId: Number(newEmp.empId),
        empName: newEmp.empName,
        designation: newEmp.designation,
        stack: newEmp.stack,
        email: newEmp.email,
      });
      setSearchId(String(newEmp.empId));
    } catch (err) {
      setAddStatus({ type: 'error', message: 'Failed to add employee', detail: err.message });
    } finally {
      setAddLoading(false);
    }
  };

  const handleFindEmployee = async (e) => {
    e.preventDefault();
    if (!searchId.trim()) return;
    setSearchLoading(true);
    setSearchStatus(null);
    setFoundEmployee(null);
    try {
      const emp = await employeeApi.getEmployeeById(searchId.trim());
      if (!emp || typeof emp !== 'object' || !emp.empId) {
        setSearchStatus({
          type: 'error',
          message: `No employee found with ID ${searchId}`,
        });
      } else {
        setFoundEmployee(emp);
        setSearchStatus({
          type: 'success',
          message: `Loaded employee #${emp.empId} (${emp.empName})`,
        });
      }
    } catch (err) {
      setSearchStatus({ type: 'error', message: 'Lookup failed', detail: err.message });
    } finally {
      setSearchLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginLoading(true);
    setLoginStatus(null);
    try {
      const res = await employeeApi.login(loginForm.empid, loginForm.password);
      setLoginStatus({
        type: 'info',
        message: 'POST /v1/user/api/login returned HTTP 200',
        detail:
          res === '' || res === null || res === undefined
            ? 'Backend EmployeeController.login() currently returns an empty string ("").'
            : `Response: ${String(res)}`,
      });
    } catch (err) {
      setLoginStatus({ type: 'error', message: 'Login request failed', detail: err.message });
    } finally {
      setLoginLoading(false);
    }
  };

  return (
    <div className="grid-2">
      <div className="page-stack">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">
                <Search size={18} color="var(--primary)" />
                Find employee
              </h2>
              <p className="card-subtitle">Look up a record to use across attendance and payroll.</p>
            </div>
          </div>

          <form onSubmit={handleFindEmployee} className="inline-form">
            <div className="field">
              <label htmlFor="employee-lookup-id">Employee ID</label>
              <input
                id="employee-lookup-id"
                type="number"
                required
                placeholder="e.g. 101"
                value={searchId}
                onChange={(e) => setSearchId(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={searchLoading}>
              <Search size={15} />
              {searchLoading ? 'Searching...' : 'Find'}
            </button>
          </form>

          {searchStatus && <StatusAlert {...searchStatus} />}

          {foundEmployee && (
            <>
              <div className="kv-list">
                <div className="kv-item">
                  <span>Employee ID</span>
                  <strong className="mono">#{foundEmployee.empId}</strong>
                </div>
                <div className="kv-item">
                  <span>Name</span>
                  <strong>{foundEmployee.empName}</strong>
                </div>
                <div className="kv-item">
                  <span>Designation</span>
                  <strong>{foundEmployee.designation}</strong>
                </div>
                <div className="kv-item">
                  <span>Stack</span>
                  <strong>{foundEmployee.stack}</strong>
                </div>
                <div className="kv-item" style={{ gridColumn: '1 / -1' }}>
                  <span>Email</span>
                  <strong>{foundEmployee.email}</strong>
                </div>
              </div>
              <div className="form-actions">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => onSelectEmployee(foundEmployee)}
                >
                  <UserCheck size={15} />
                  Set as active employee
                </button>
              </div>
            </>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">
                <LogIn size={18} color="var(--primary)" />
                Check employee login
              </h2>
              <p className="card-subtitle">Check the login response for an employee.</p>
            </div>
          </div>

          <form onSubmit={handleLogin}>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="login-employee-id">Employee ID *</label>
                <input
                  id="login-employee-id"
                  type="number"
                  required
                  placeholder="e.g. 101"
                  value={loginForm.empid}
                  onChange={(e) => setLoginForm({ ...loginForm, empid: e.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="login-password">Password *</label>
                <input
                  id="login-password"
                  type="password"
                  required
                  placeholder="••••••••"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                />
              </div>
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={loginLoading}>
                <LogIn size={15} />
                {loginLoading ? 'Signing in...' : 'Check login'}
              </button>
            </div>
          </form>

          {loginStatus && <StatusAlert {...loginStatus} />}
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">
              <UserPlus size={18} color="var(--primary)" />
              Add employee
            </h2>
            <p className="card-subtitle">Create an employee record and set initial login details.</p>
          </div>
        </div>

        <form onSubmit={handleAddEmployee}>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="add-employee-id">Employee ID *</label>
              <input
                id="add-employee-id"
                type="number"
                required
                placeholder="e.g. 101"
                value={newEmp.empId}
                onChange={(e) => setNewEmp({ ...newEmp, empId: e.target.value })}
              />
            </div>
            <div className="field">
              <label htmlFor="add-employee-name">Full Name *</label>
              <input
                id="add-employee-name"
                type="text"
                required
                placeholder="e.g. Aarav Sharma"
                value={newEmp.empName}
                onChange={(e) => setNewEmp({ ...newEmp, empName: e.target.value })}
              />
            </div>
            <div className="field">
              <label htmlFor="add-employee-designation">Designation *</label>
              <input
                id="add-employee-designation"
                type="text"
                required
                placeholder="e.g. Software Engineer"
                value={newEmp.designation}
                onChange={(e) => setNewEmp({ ...newEmp, designation: e.target.value })}
              />
            </div>
            <div className="field">
              <label htmlFor="add-employee-stack">Tech Stack *</label>
              <input
                id="add-employee-stack"
                type="text"
                required
                placeholder="e.g. Java Spring Boot / React"
                value={newEmp.stack}
                onChange={(e) => setNewEmp({ ...newEmp, stack: e.target.value })}
              />
            </div>
            <div className="field">
              <label htmlFor="add-employee-email">Email *</label>
              <input
                id="add-employee-email"
                type="email"
                required
                placeholder="aarav@company.com"
                value={newEmp.email}
                onChange={(e) => setNewEmp({ ...newEmp, email: e.target.value })}
              />
            </div>
            <div className="field">
              <label htmlFor="add-employee-password">Password *</label>
              <input
                id="add-employee-password"
                type="password"
                required
                placeholder="••••••••"
                value={newEmp.password}
                onChange={(e) => setNewEmp({ ...newEmp, password: e.target.value })}
              />
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={addLoading}>
              <UserPlus size={15} />
              {addLoading ? 'Creating...' : 'Create Employee'}
            </button>
          </div>
        </form>

        {addStatus && <StatusAlert {...addStatus} />}
      </div>
    </div>
  );
}

