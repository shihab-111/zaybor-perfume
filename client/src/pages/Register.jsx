import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import Logo from '@/components/Logo';
import { useAuth } from '@/context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (form.password.length < 8) return toast.error('Use at least 8 characters for your password.');
    setBusy(true);
    try {
      await register(form);
      toast.success('Account created. Happy shopping.');
      navigate('/');
    } catch (err) { toast.error(err.message); } finally { setBusy(false); }
  };

  return (
    <div className="wrap flex min-h-[calc(100svh-164px)] md:min-h-[calc(100svh-108px)] items-center justify-center py-14">
      <div className="card w-full max-w-md p-8 sm:p-10">
        <div className="flex justify-center"><Logo /></div>
        <h1 className="mt-6 text-center text-2xl font-semibold">Create your account</h1>
        <p className="mt-1 text-center text-sm text-muted">One account for orders, addresses and delivery tracking.</p>

        <form onSubmit={submit} className="mt-8 space-y-4">
          <div>
            <label className="label" htmlFor="name">Full name</label>
            <input id="name" className="field" value={form.name} onChange={set('name')} required />
          </div>
          <div>
            <label className="label" htmlFor="email">Email</label>
            <input id="email" type="email" autoComplete="email" className="field" value={form.email} onChange={set('email')} required />
          </div>
          <div>
            <label className="label" htmlFor="phone">Phone <span className="font-normal text-muted">(optional)</span></label>
            <input id="phone" className="field" value={form.phone} onChange={set('phone')} placeholder="01XXXXXXXXX" />
          </div>
          <div>
            <label className="label" htmlFor="password">Password</label>
            <input id="password" type="password" autoComplete="new-password" className="field" value={form.password} onChange={set('password')} required />
            <p className="mt-1 text-xs text-muted">At least 8 characters.</p>
          </div>
          <button type="submit" disabled={busy} className="btn-primary w-full py-3">{busy ? 'Creating…' : 'Create account'}</button>
        </form>

        <p className="mt-6 text-center text-sm text-muted">
          Already have an account? <Link to="/login" className="font-medium text-leaf-700 hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
