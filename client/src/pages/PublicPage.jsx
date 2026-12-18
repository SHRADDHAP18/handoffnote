import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api, formatDate } from '../api/client';
import TaskCard from '../components/TaskCard';

const PRIORITY = { high: 0, medium: 1, low: 2 };
// Order: blocked, then open by priority, then done
const rank = (t) => (t.status === 'blocked' ? 0 : t.status === 'done' ? 20 : 10) + PRIORITY[t.priority];

export default function PublicPage() {
  const { token } = useParams();
  const [handoff, setHandoff] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api(`/public/${token}`).then(setHandoff).catch((err) => setError(err.message));
  }, [token]);

  if (error) return <p className="error">{error}</p>;
  if (!handoff) return <p className="muted">Loading...</p>;

  return (
    <>
      <h1>{handoff.title}</h1>
      <p className="muted">{formatDate(handoff.startDate)} to {formatDate(handoff.endDate)} · read-only</p>
      {handoff.tasks.length === 0 && <p className="muted">No tasks in this handoff.</p>}
      {[...handoff.tasks].sort((a, b) => rank(a) - rank(b)).map((task) => (
        <TaskCard key={task._id} task={task} />
      ))}
    </>
  );
}
