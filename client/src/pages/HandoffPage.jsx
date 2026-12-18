import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, formatDate } from '../api/client';
import Readiness from '../components/Readiness';
import TaskCard from '../components/TaskCard';
import TaskForm from '../components/TaskForm';

export default function HandoffPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [handoff, setHandoff] = useState(null);
  const [editing, setEditing] = useState(null); // null, 'new', or a task
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const load = useCallback(
    () => api(`/handoffs/${id}`).then(setHandoff).catch((err) => setError(err.message)),
    [id]
  );
  useEffect(() => { load(); }, [load]);

  async function run(action) {
    setError('');
    try {
      await action();
    } catch (err) {
      setError(err.message);
    }
  }

  async function saveTask(fields) {
    if (editing === 'new') await api(`/handoffs/${id}/tasks`, { method: 'POST', body: fields });
    else await api(`/tasks/${editing._id}`, { method: 'PATCH', body: fields });
    setEditing(null);
    await load();
  }

  const deleteTask = (task) => run(async () => {
    if (!window.confirm(`Delete "${task.title}"?`)) return;
    await api(`/tasks/${task._id}`, { method: 'DELETE' });
    await load();
  });

  const deleteHandoff = () => run(async () => {
    if (!window.confirm('Delete this handoff and all its tasks?')) return;
    await api(`/handoffs/${id}`, { method: 'DELETE' });
    navigate('/');
  });

  const togglePublish = () => run(async () => {
    const method = handoff.status === 'published' ? 'DELETE' : 'POST';
    setHandoff(await api(`/handoffs/${id}/publish`, { method }));
    setCopied(false);
  });

  if (!handoff) return <p className={error ? 'error' : 'muted'}>{error || 'Loading...'}</p>;

  const shareUrl = `${window.location.origin}/share/${handoff.shareToken}`;
  const copy = () => run(async () => {
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
  });

  return (
    <>
      <Link to="/" className="muted">← All handoffs</Link>
      <h1>{handoff.title}</h1>
      <p className="muted">{formatDate(handoff.startDate)} to {formatDate(handoff.endDate)}</p>
      {error && <p className="error">{error}</p>}
      <Readiness {...handoff.readiness} />
      {handoff.status === 'published' && (
        <div className="card">
          <label>Read-only link<input readOnly value={shareUrl} onFocus={(e) => e.target.select()} /></label>
          <div className="actions"><button onClick={copy}>{copied ? 'Copied' : 'Copy link'}</button></div>
        </div>
      )}
      <div className="actions">
        <button onClick={togglePublish}>{handoff.status === 'published' ? 'Revoke link' : 'Publish and get link'}</button>
        <button className="ghost danger" onClick={deleteHandoff}>Delete handoff</button>
      </div>
      <h2>Tasks</h2>
      {editing ? (
        <TaskForm
          key={editing === 'new' ? 'new' : editing._id}
          task={editing === 'new' ? null : editing}
          onSave={saveTask}
          onCancel={() => setEditing(null)}
        />
      ) : (
        <button onClick={() => setEditing('new')}>+ Add task</button>
      )}
      {handoff.tasks.map((task) => (
        <TaskCard key={task._id} task={task}>
          <button className="ghost" onClick={() => setEditing(task)}>Edit</button>
          <button className="ghost danger" onClick={() => deleteTask(task)}>Delete</button>
        </TaskCard>
      ))}
    </>
  );
}
