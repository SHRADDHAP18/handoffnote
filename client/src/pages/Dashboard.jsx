import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, formatDate } from '../api/client';

export default function Dashboard() {
  const navigate = useNavigate();
  const [handoffs, setHandoffs] = useState(null);
  const [form, setForm] = useState({ title: '', startDate: '', endDate: '' });
  const [error, setError] = useState('');
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  useEffect(() => {
    api('/handoffs').then(setHandoffs).catch((err) => setError(err.message));
  }, []);

  async function create(e) {
    e.preventDefault();
    setError('');
    try {
      const handoff = await api('/handoffs', { method: 'POST', body: form });
      navigate(`/handoffs/${handoff._id}`);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <form className="card" onSubmit={create}>
        <h2>New handoff</h2>
        <label>Title<input name="title" placeholder="e.g. Diwali leave" value={form.title} onChange={change} required /></label>
        <div className="row">
          <label>From<input name="startDate" type="date" value={form.startDate} onChange={change} required /></label>
          <label>To<input name="endDate" type="date" value={form.endDate} onChange={change} required /></label>
        </div>
        {error && <p className="error">{error}</p>}
        <button>Create handoff</button>
      </form>
      <h2>Your handoffs</h2>
      {handoffs === null && !error && <p className="muted">Loading...</p>}
      {handoffs?.length === 0 && <p className="muted">No handoffs yet. Create your first one above.</p>}
      {handoffs?.map((h) => (
        <Link key={h._id} to={`/handoffs/${h._id}`} className="card item">
          <div>
            <strong>{h.title}</strong>
            <div className="muted">{formatDate(h.startDate)} to {formatDate(h.endDate)} · {h.tasks.length} {h.tasks.length === 1 ? 'task' : 'tasks'}</div>
          </div>
          <span className={`badge ${h.status}`}>{h.status} · {h.readiness.score}% ready</span>
        </Link>
      ))}
    </>
  );
}
