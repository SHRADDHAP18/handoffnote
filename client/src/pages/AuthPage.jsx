import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function AuthPage() {
  const { authenticate } = useAuth();
  const [mode, setMode] = useState('login');
  const [fields, setFields] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const change = (e) => setFields({ ...fields, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await authenticate(mode, fields);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <form className="card narrow" onSubmit={submit}>
      <h1>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1>
      {mode === 'register' && (
        <label>Name<input name="name" value={fields.name} onChange={change} required /></label>
      )}
      <label>Email<input name="email" type="email" value={fields.email} onChange={change} required /></label>
      <label>Password<input name="password" type="password" value={fields.password} onChange={change} required /></label>
      {error && <p className="error">{error}</p>}
      <button disabled={busy}>{mode === 'login' ? 'Log in' : 'Sign up'}</button>
      <button type="button" className="ghost" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}>
        {mode === 'login' ? 'New here? Sign up' : 'Have an account? Log in'}
      </button>
    </form>
  );
}
