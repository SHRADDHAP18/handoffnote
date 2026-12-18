import { useState } from 'react';

const empty = { title: '', owner: '', status: 'todo', priority: 'medium', dueDate: '', nextStep: '', blocker: '', links: '' };

const toForm = (task) => ({
  ...empty,
  ...Object.fromEntries(Object.keys(empty).map((key) => [key, task[key] ?? empty[key]])),
  dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '',
  links: task.links.join('\n'),
});

export default function TaskForm({ task, onSave, onCancel }) {
  const [form, setForm] = useState(() => (task ? toForm(task) : empty));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await onSave({
        ...form,
        dueDate: form.dueDate || null,
        links: form.links.split('\n').map((l) => l.trim()).filter(Boolean),
      });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <form className="card" onSubmit={submit}>
      <h3>{task ? 'Edit task' : 'New task'}</h3>
      <label>Task<input name="title" value={form.title} onChange={change} required autoFocus /></label>
      <label>Owner while you're away<input name="owner" value={form.owner} onChange={change} /></label>
      <div className="row">
        <label>Status
          <select name="status" value={form.status} onChange={change}>
            <option value="todo">To do</option>
            <option value="in_progress">In progress</option>
            <option value="blocked">Blocked</option>
            <option value="done">Done</option>
          </select>
        </label>
        <label>Priority
          <select name="priority" value={form.priority} onChange={change}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </label>
        <label>Due date<input type="date" name="dueDate" value={form.dueDate} onChange={change} /></label>
      </div>
      <label>Next step<textarea name="nextStep" value={form.nextStep} onChange={change} /></label>
      {form.status === 'blocked' && (
        <label>What's blocking it?<textarea name="blocker" value={form.blocker} onChange={change} /></label>
      )}
      <label>Links (one per line)<textarea name="links" placeholder="https://..." value={form.links} onChange={change} /></label>
      {error && <p className="error">{error}</p>}
      <div className="actions">
        <button disabled={busy}>Save task</button>
        <button type="button" className="ghost" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
