import { formatDate } from '../api/client';

const LABELS = { todo: 'To do', in_progress: 'In progress', blocked: 'Blocked', done: 'Done' };

export default function TaskCard({ task, children }) {
  return (
    <div className={`card task ${task.status}`}>
      <div className="task-head">
        <strong>{task.title}</strong>
        <span className={`badge ${task.status}`}>{LABELS[task.status]}</span>
      </div>
      <div className="muted">
        {task.priority} priority · {task.owner || 'No owner'} · {task.dueDate ? `due ${formatDate(task.dueDate)}` : 'no due date'}
      </div>
      {task.status === 'blocked' && <p><b>Blocked by:</b> {task.blocker}</p>}
      {task.nextStep && <p><b>Next step:</b> {task.nextStep}</p>}
      {task.links.map((url, i) => (
        <a key={i} className="link" href={url} target="_blank" rel="noreferrer">{url}</a>
      ))}
      {children && <div className="actions">{children}</div>}
    </div>
  );
}
