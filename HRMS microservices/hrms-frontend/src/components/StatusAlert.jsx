import { AlertCircle, CheckCircle2, Info } from 'lucide-react';

export default function StatusAlert({ type = 'info', message, detail }) {
  if (!message) return null;

  const Icon =
    type === 'success' ? CheckCircle2 : type === 'error' ? AlertCircle : Info;

  return (
    <div className={`alert alert-${type}`} role={type === 'error' ? 'alert' : 'status'}>
      <Icon size={18} aria-hidden="true" />
      <div>
        <div className="alert-message">{message}</div>
        {detail && (
          <div className="alert-detail">
            {detail}
          </div>
        )}
      </div>
    </div>
  );
}

