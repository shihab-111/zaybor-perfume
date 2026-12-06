import { useState } from 'react';
import toast from 'react-hot-toast';
import { Trash2, Plus } from 'lucide-react';
import api from '@/api/client';
import { useAuth } from '@/context/AuthContext';

export default function Account() {
  const { user, setUser } = useAuth();
  const [profile, setProfile] = useState({ name: user.name, email: user.email, phone: user.phone || '' });
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });
  const [addr, setAddr] = useState({ label: 'Home', fullName: user.name, phone: user.phone || '', line1: '', line2: '', area: '', city: 'Dhaka', postcode: '' });
  const [showAddr, setShowAddr] = useState(false);
  const [busy, setBusy] = useState(false);

  const saveProfile = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { data } = await api.put('/auth/profile', { ...profile, ...(pw.newPassword ? pw : {}) });
      setUser(data.user);
      setPw({ currentPassword: '', newPassword: '' });
      toast.success('Profile saved.');
    } catch (err) { toast.error(err.message); } finally { setBusy(false); }
  };

  const addAddress = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { data } = await api.post('/auth/addresses', addr);
      setUser({ ...user, addresses: data.addresses });
      setShowAddr(false);
      toast.success('Address added.');
    } catch (err) { toast.error(err.message); } finally { setBusy(false); }
  };

  const removeAddress = async (id) => {
    try {
      const { data } = await api.delete(`/auth/addresses/${id}`);
      setUser({ ...user, addresses: data.addresses });
      toast.success('Address removed.');
    } catch (err) { toast.error(err.message); }
  };

  return (
    <div className="wrap py-8">
      <h1 className="font-display text-[clamp(1.9rem,3.4vw,3rem)] font-semibold">Your account</h1>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <form onSubmit={saveProfile} className="card p-6">
          <h2 className="text-lg font-semibold">Profile</h2>
          <div className="mt-5 space-y-4">
            <div><label className="label" htmlFor="n">Name</label>
              <input id="n" className="field" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} /></div>
            <div><label className="label" htmlFor="e">Email</label>
              <input id="e" type="email" className="field" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} /></div>
            <div><label className="label" htmlFor="p">Phone</label>
              <input id="p" className="field" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} /></div>

            <div className="border-t border-ink/8 pt-4">
              <p className="text-sm font-medium">Change password</p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <input type="password" className="field" placeholder="Current password" autoComplete="current-password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} />
                <input type="password" className="field" placeholder="New password" autoComplete="new-password" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} />
              </div>
            </div>

            <button type="submit" disabled={busy} className="btn-primary w-full">Save changes</button>
          </div>
        </form>

        <div className="card p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Delivery addresses</h2>
            <button onClick={() => setShowAddr((s) => !s)} className="btn-ghost h-9 px-3 text-xs">
              <Plus size={14} /> Add
            </button>
          </div>

          {user.addresses?.length === 0 && !showAddr && (
            <p className="mt-4 text-sm text-muted">No saved addresses yet. Add one to check out faster.</p>
          )}

          <ul className="mt-4 space-y-3">
            {user.addresses?.map((a) => (
              <li key={a._id} className="flex items-start justify-between gap-3 rounded-xl border border-ink/10 p-4">
                <div className="text-sm">
                  <p className="font-medium">{a.label} {a.isDefault && <span className="chip ml-1 bg-sprout text-leaf-700">Default</span>}</p>
                  <p className="mt-1 text-muted">{a.fullName} · {a.phone}</p>
                  <p className="text-muted">{[a.line1, a.line2, a.area, a.city, a.postcode].filter(Boolean).join(', ')}</p>
                </div>
                <button onClick={() => removeAddress(a._id)} className="text-muted hover:text-clay" aria-label="Remove address"><Trash2 size={16} /></button>
              </li>
            ))}
          </ul>

          {showAddr && (
            <form onSubmit={addAddress} className="mt-5 space-y-3 border-t border-ink/8 pt-5">
              <div className="grid gap-3 sm:grid-cols-2">
                <input className="field" placeholder="Label (Home, Office)" value={addr.label} onChange={(e) => setAddr({ ...addr, label: e.target.value })} />
                <input className="field" placeholder="Recipient name" value={addr.fullName} onChange={(e) => setAddr({ ...addr, fullName: e.target.value })} required />
                <input className="field" placeholder="Phone" value={addr.phone} onChange={(e) => setAddr({ ...addr, phone: e.target.value })} required />
                <input className="field" placeholder="Area" value={addr.area} onChange={(e) => setAddr({ ...addr, area: e.target.value })} />
                <input className="field sm:col-span-2" placeholder="House and road" value={addr.line1} onChange={(e) => setAddr({ ...addr, line1: e.target.value })} required />
                <input className="field" placeholder="City" value={addr.city} onChange={(e) => setAddr({ ...addr, city: e.target.value })} required />
                <input className="field" placeholder="Postcode" value={addr.postcode} onChange={(e) => setAddr({ ...addr, postcode: e.target.value })} />
              </div>
              <button type="submit" disabled={busy} className="btn-primary w-full">Save address</button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
