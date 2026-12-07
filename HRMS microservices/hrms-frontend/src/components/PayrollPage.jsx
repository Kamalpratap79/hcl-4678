import { useEffect, useState } from 'react';
import { Calculator, FileText, History, Landmark, Search, Sparkles } from 'lucide-react';
import { payrollApi } from '../api/hrmsApi';
import StatusAlert from './StatusAlert';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function fmtCurrency(val) {
  const num = Number(val ?? 0);
  return num.toLocaleString('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
  });
}

export default function PayrollPage({ activeEmployee }) {
  const currentMonth = String(new Date().getMonth() + 1);
  const currentYear = String(new Date().getFullYear());
  const defaultId = activeEmployee?.empId ? String(activeEmployee.empId) : '';

  // 1. Add salary structure
  const [structForm, setStructForm] = useState({
    employeeId: defaultId,
    basicSalary: '50000',
    hra: '20000',
    otherAllowance: '5000',
    pf: '1800',
    esi: '500',
  });
  const [structAddStatus, setStructAddStatus] = useState(null);
  const [structAddLoading, setStructAddLoading] = useState(false);

  // 2. Find salary structure
  const [lookupId, setLookupId] = useState(defaultId);
  const [fetchedStructure, setFetchedStructure] = useState(null);
  const [structLookupStatus, setStructLookupStatus] = useState(null);
  const [structLookupLoading, setStructLookupLoading] = useState(false);

  // 3. Calculate Salary (Manual)
  const [calcMode, setCalcMode] = useState('attendance'); // 'attendance' | 'manual'
  const [calcForm, setCalcForm] = useState({
    employeeId: defaultId,
    month: currentMonth,
    year: currentYear,
    totalWorkingDays: '22',
    presentDays: '20',
  });
  const [calculatedPayroll, setCalculatedPayroll] = useState(null);
  const [calcStatus, setCalcStatus] = useState(null);
  const [calcLoading, setCalcLoading] = useState(false);

  // 4. Payroll history
  const [historyId, setHistoryId] = useState(defaultId);
  const [historyList, setHistoryList] = useState([]);
  const [historyStatus, setHistoryStatus] = useState(null);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [selectedPayslip, setSelectedPayslip] = useState(null);

  useEffect(() => {
    if (activeEmployee?.empId) {
      const idStr = String(activeEmployee.empId);
      setStructForm((p) => ({ ...p, employeeId: p.employeeId || idStr }));
      setLookupId((p) => p || idStr);
      setCalcForm((p) => ({ ...p, employeeId: p.employeeId || idStr }));
      setHistoryId((p) => p || idStr);
    }
  }, [activeEmployee]);

  const previewGross =
    Number(structForm.basicSalary || 0) +
    Number(structForm.hra || 0) +
    Number(structForm.otherAllowance || 0);
  const previewDeductions = Number(structForm.pf || 0) + Number(structForm.esi || 0);

  const handleAddStructure = async (e) => {
    e.preventDefault();
    setStructAddLoading(true);
    setStructAddStatus(null);
    try {
      const saved = await payrollApi.addSalaryStructure(structForm);
      setStructAddStatus({
        type: 'success',
        message: `Salary structure saved for Employee #${saved.employeeId}`,
      });
      setFetchedStructure(saved);
      setLookupId(String(saved.employeeId));
    } catch (err) {
      setStructAddStatus({
        type: 'error',
        message: 'Could not save salary structure',
        detail: err.message,
      });
    } finally {
      setStructAddLoading(false);
    }
  };

  const handleGetStructure = async (e) => {
    e.preventDefault();
    if (!lookupId.trim()) return;
    setStructLookupLoading(true);
    setStructLookupStatus(null);
    setFetchedStructure(null);
    try {
      const data = await payrollApi.getSalaryStructure(lookupId.trim());
      setFetchedStructure(data);
    } catch (err) {
      setStructLookupStatus({
        type: 'error',
        message: 'Salary structure not found',
        detail: err.message,
      });
    } finally {
      setStructLookupLoading(false);
    }
  };

  const handleCalculatePayroll = async (e) => {
    e.preventDefault();
    setCalcLoading(true);
    setCalcStatus(null);
    setCalculatedPayroll(null);
    try {
      const result =
        calcMode === 'attendance'
          ? await payrollApi.calculateFromAttendance({
              empId: calcForm.employeeId,
              month: calcForm.month,
              year: calcForm.year,
              totalWorkingDays: calcForm.totalWorkingDays,
            })
          : await payrollApi.calculateSalary({
              employeeId: calcForm.employeeId,
              month: calcForm.month,
              year: calcForm.year,
              totalWorkingDays: calcForm.totalWorkingDays,
              presentDays: calcForm.presentDays,
            });
      setCalculatedPayroll(result);
      setCalcStatus({
        type: 'success',
        message: `Payroll calculated for Employee #${result.employeeId} (${MONTHS[(result.month || 1) - 1]} ${result.year})`,
      });
    } catch (err) {
      setCalcStatus({
        type: 'error',
        message: 'Payroll calculation failed',
        detail: err.message,
      });
    } finally {
      setCalcLoading(false);
    }
  };

  const handleFetchHistory = async (e) => {
    e.preventDefault();
    if (!historyId.trim()) return;
    setHistoryLoading(true);
    setHistoryStatus(null);
    setSelectedPayslip(null);
    try {
      const rows = await payrollApi.getPayrollHistory(historyId.trim());
      const list = Array.isArray(rows) ? rows : [];
      setHistoryList(list);
      if (list.length === 0) {
        setHistoryStatus({
          type: 'info',
          message: `No payroll records found for Employee #${historyId}`,
        });
      }
    } catch (err) {
      setHistoryStatus({
        type: 'error',
        message: 'Failed to load payroll history',
        detail: err.message,
      });
    } finally {
      setHistoryLoading(false);
    }
  };

  return (
    <div className="page-stack">
      {/* Row 1: Salary Structure Add & Lookup */}
      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">
                <Landmark size={18} color="var(--primary)" />
                Add Salary Structure
              </h2>
              <p className="card-subtitle">Set base pay, allowances, and deductions.</p>
            </div>
          </div>

          <form onSubmit={handleAddStructure}>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="structure-employee-id">Employee ID *</label>
                <input
                  id="structure-employee-id"
                  type="number"
                  required
                  placeholder="e.g. 101"
                  value={structForm.employeeId}
                  onChange={(e) => setStructForm({ ...structForm, employeeId: e.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="structure-basic-salary">Basic Salary *</label>
                <input
                  id="structure-basic-salary"
                  type="number"
                  step="0.01"
                  required
                  value={structForm.basicSalary}
                  onChange={(e) => setStructForm({ ...structForm, basicSalary: e.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="structure-hra">HRA</label>
                <input
                  id="structure-hra"
                  type="number"
                  step="0.01"
                  value={structForm.hra}
                  onChange={(e) => setStructForm({ ...structForm, hra: e.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="structure-allowance">Other Allowance</label>
                <input
                  id="structure-allowance"
                  type="number"
                  step="0.01"
                  value={structForm.otherAllowance}
                  onChange={(e) =>
                    setStructForm({ ...structForm, otherAllowance: e.target.value })
                  }
                />
              </div>
              <div className="field">
                <label htmlFor="structure-pf">PF Deduction</label>
                <input
                  id="structure-pf"
                  type="number"
                  step="0.01"
                  value={structForm.pf}
                  onChange={(e) => setStructForm({ ...structForm, pf: e.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="structure-esi">ESI Deduction</label>
                <input
                  id="structure-esi"
                  type="number"
                  step="0.01"
                  value={structForm.esi}
                  onChange={(e) => setStructForm({ ...structForm, esi: e.target.value })}
                />
              </div>
            </div>

            <div className="payroll-estimate tabular-nums">
              <span>Estimated gross <strong>{fmtCurrency(previewGross)}</strong></span>
              <span>Estimated net at full attendance <strong>{fmtCurrency(previewGross - previewDeductions)}</strong></span>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={structAddLoading}>
                <Landmark size={15} />
                {structAddLoading ? 'Saving...' : 'Save Salary Structure'}
              </button>
            </div>
          </form>

          {structAddStatus && <StatusAlert {...structAddStatus} />}
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">
                <Search size={18} color="var(--primary)" />
                Get Salary Structure
              </h2>
              <p className="card-subtitle">Find the saved pay components for an employee.</p>
            </div>
          </div>

          <form onSubmit={handleGetStructure} className="inline-form">
            <div className="field">
              <label htmlFor="structure-lookup-id">Employee ID</label>
              <input
                id="structure-lookup-id"
                type="number"
                required
                placeholder="e.g. 101"
                value={lookupId}
                onChange={(e) => setLookupId(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={structLookupLoading}>
              <Search size={15} />
              {structLookupLoading ? 'Loading...' : 'Fetch'}
            </button>
          </form>

          {structLookupStatus && <StatusAlert {...structLookupStatus} />}

          {fetchedStructure && (
            <div className="kv-list tabular-nums">
              <div className="kv-item">
                <span>Employee ID</span>
                <strong className="mono">#{fetchedStructure.employeeId}</strong>
              </div>
              <div className="kv-item">
                <span>Basic Salary</span>
                <strong>{fmtCurrency(fetchedStructure.basicSalary)}</strong>
              </div>
              <div className="kv-item">
                <span>HRA</span>
                <strong>{fmtCurrency(fetchedStructure.hra)}</strong>
              </div>
              <div className="kv-item">
                <span>Other Allowance</span>
                <strong>{fmtCurrency(fetchedStructure.otherAllowance)}</strong>
              </div>
              <div className="kv-item">
                <span>PF</span>
                <strong>{fmtCurrency(fetchedStructure.pf)}</strong>
              </div>
              <div className="kv-item">
                <span>ESI</span>
                <strong>{fmtCurrency(fetchedStructure.esi)}</strong>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Row 2: Calculate Payroll (From Attendance OR Manual) */}
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">
              <Calculator size={18} color="var(--primary)" />
              Calculate monthly payroll
            </h2>
            <p className="card-subtitle">Use recorded attendance or enter present days manually.</p>
          </div>
          <div className="segmented-control" role="group" aria-label="Attendance source">
            <button
              type="button"
              className="btn btn-sm"
              aria-pressed={calcMode === 'attendance'}
              onClick={() => setCalcMode('attendance')}
            >
              <Sparkles size={14} /> From Attendance
            </button>
            <button
              type="button"
              className="btn btn-sm"
              aria-pressed={calcMode === 'manual'}
              onClick={() => setCalcMode('manual')}
            >
              <Calculator size={14} /> Manual Days
            </button>
          </div>
        </div>

        <form onSubmit={handleCalculatePayroll}>
          <div className="form-grid-3">
            <div className="field">
              <label htmlFor="payroll-employee-id">Employee ID *</label>
              <input
                id="payroll-employee-id"
                type="number"
                required
                placeholder="e.g. 101"
                value={calcForm.employeeId}
                onChange={(e) => setCalcForm({ ...calcForm, employeeId: e.target.value })}
              />
            </div>
            <div className="field">
              <label htmlFor="payroll-month">Month *</label>
              <select
                id="payroll-month"
                value={calcForm.month}
                onChange={(e) => setCalcForm({ ...calcForm, month: e.target.value })}
              >
                {MONTHS.map((m, idx) => (
                  <option key={m} value={idx + 1}>
                    {idx + 1} — {m}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="payroll-year">Year *</label>
              <input
                id="payroll-year"
                type="number"
                required
                min="2000"
                value={calcForm.year}
                onChange={(e) => setCalcForm({ ...calcForm, year: e.target.value })}
              />
            </div>
            <div className="field">
              <label htmlFor="payroll-working-days">Total Working Days *</label>
              <input
                id="payroll-working-days"
                type="number"
                required
                min="1"
                max="31"
                value={calcForm.totalWorkingDays}
                onChange={(e) => setCalcForm({ ...calcForm, totalWorkingDays: e.target.value })}
              />
            </div>
            {calcMode === 'manual' && (
              <div className="field">
                <label htmlFor="payroll-present-days">Present Days *</label>
                <input
                  id="payroll-present-days"
                  type="number"
                  required
                  min="0"
                  max="31"
                  value={calcForm.presentDays}
                  onChange={(e) => setCalcForm({ ...calcForm, presentDays: e.target.value })}
                />
              </div>
            )}
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={calcLoading}>
              <Calculator size={15} />
              {calcLoading
                ? 'Calculating...'
                : calcMode === 'attendance'
                ? 'Calculate From Attendance'
                : 'Calculate Manual Payroll'}
            </button>
          </div>
        </form>

        {calcStatus && <StatusAlert {...calcStatus} />}

        {calculatedPayroll && (
          <div className="kv-list tabular-nums">
            <div className="kv-item">
              <span>Payroll ID / Employee</span>
              <strong className="mono">
                #{calculatedPayroll.id} (Emp #{calculatedPayroll.employeeId})
              </strong>
            </div>
            <div className="kv-item">
              <span>Attendance (Present / Working / Absent)</span>
              <strong>
                {calculatedPayroll.presentDays} / {calculatedPayroll.totalWorkingDays} (Absent:{' '}
                {calculatedPayroll.absentDays})
              </strong>
            </div>
            <div className="kv-item">
              <span>Gross Salary</span>
              <strong>{fmtCurrency(calculatedPayroll.grossSalary)}</strong>
            </div>
            <div className="kv-item">
              <span>Absent Deduction</span>
              <strong style={{ color: 'var(--danger)' }}>
                -{fmtCurrency(calculatedPayroll.absentDeduction)}
              </strong>
            </div>
            <div className="kv-item">
              <span>PF + ESI</span>
              <strong style={{ color: 'var(--danger)' }}>
                -{fmtCurrency(calculatedPayroll.pf)} / -{fmtCurrency(calculatedPayroll.esi)}
              </strong>
            </div>
            <div className="kv-item">
              <span>Net Salary</span>
              <strong style={{ color: 'var(--success)', fontSize: 17 }}>
                {fmtCurrency(calculatedPayroll.netSalary)}
              </strong>
            </div>
          </div>
        )}
      </div>

      {/* Row 3: Payroll History */}
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">
              <History size={18} color="var(--primary)" />
              Payroll History
            </h2>
            <p className="card-subtitle">Look up past calculations and open an individual payslip.</p>
          </div>
          <form onSubmit={handleFetchHistory} className="inline-form">
            <div className="field">
              <label htmlFor="history-employee-id">Employee ID</label>
              <input
                id="history-employee-id"
                type="number"
                required
                placeholder="e.g. 101"
                value={historyId}
                onChange={(e) => setHistoryId(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary btn-sm" disabled={historyLoading}>
              <Search size={14} />
              {historyLoading ? 'Loading...' : 'Load History'}
            </button>
          </form>
        </div>

        {historyStatus && <StatusAlert {...historyStatus} />}

        {historyList.length > 0 && (
          <div className="table-wrap" tabIndex={0} role="region" aria-label="Payroll history results">
            <table className="tabular-nums">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Period</th>
                  <th>Working / Present / Absent</th>
                  <th>Gross Salary</th>
                  <th>Absent Deduction</th>
                  <th>PF</th>
                  <th>ESI</th>
                  <th>Net Salary</th>
                  <th>Payslip</th>
                </tr>
              </thead>
              <tbody>
                {historyList.map((row) => (
                  <tr key={row.id}>
                    <td className="mono">#{row.id}</td>
                    <td>
                      {MONTHS[(row.month || 1) - 1]} {row.year}
                    </td>
                    <td>
                      {row.totalWorkingDays} / {row.presentDays} / {row.absentDays}
                    </td>
                    <td>{fmtCurrency(row.grossSalary)}</td>
                    <td style={{ color: 'var(--danger)' }}>
                      -{fmtCurrency(row.absentDeduction)}
                    </td>
                    <td>{fmtCurrency(row.pf)}</td>
                    <td>{fmtCurrency(row.esi)}</td>
                    <td style={{ fontWeight: 700, color: 'var(--success)' }}>
                      {fmtCurrency(row.netSalary)}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setSelectedPayslip(row)}
                      >
                        <FileText size={13} /> View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {selectedPayslip && (
          <div className="kv-list tabular-nums" style={{ marginTop: 16 }}>
            <div className="kv-item">
              <span>Payslip Summary</span>
              <strong>
                Employee #{selectedPayslip.employeeId} —{' '}
                {MONTHS[(selectedPayslip.month || 1) - 1]} {selectedPayslip.year}
              </strong>
            </div>
            <div className="kv-item">
              <span>Calculated At</span>
              <strong className="mono">{selectedPayslip.calculatedAt || '—'}</strong>
            </div>
            <div className="kv-item">
              <span>Gross Earnings</span>
              <strong>{fmtCurrency(selectedPayslip.grossSalary)}</strong>
            </div>
            <div className="kv-item">
              <span>Total Deductions (Absent + PF + ESI)</span>
              <strong style={{ color: 'var(--danger)' }}>
                -
                {fmtCurrency(
                  Number(selectedPayslip.absentDeduction || 0) +
                    Number(selectedPayslip.pf || 0) +
                    Number(selectedPayslip.esi || 0)
                )}
              </strong>
            </div>
            <div className="kv-item" style={{ gridColumn: '1 / -1' }}>
              <span>Net Payable</span>
              <strong style={{ color: 'var(--success)', fontSize: 18 }}>
                {fmtCurrency(selectedPayslip.netSalary)}
              </strong>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

