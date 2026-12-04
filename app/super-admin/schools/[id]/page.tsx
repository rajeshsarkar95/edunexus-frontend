'use client';

import { ChangeEvent, FormEvent, useCallback, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { apiRequest } from '@/lib/api';
import SuperAdminLayout from '@/components/super-admin/SuperAdminLayout';

type School = {
  _id: string; name: string; schoolId: string; email?: string; phone?: string; logo?: string;
  address?: string; city?: string; state?: string; country?: string; postalCode?: string;
  website?: string; principalName?: string; schoolType?: string; board?: string; status: string;
  createdAt: string; counts?: { students: number; teachers: number; parents: number; classes: number };
};
type Administrator = { _id: string; name: string; email: string; phone?: string; isActive: boolean };
type SchoolFields = Pick<School, 'name' | 'email' | 'phone' | 'address' | 'city' | 'state' | 'country' | 'postalCode' | 'website' | 'principalName' | 'schoolType' | 'board'>;
const fields: { key: keyof SchoolFields; label: string; type?: string }[] = [
  { key: 'name', label: 'School name' }, { key: 'email', label: 'School email', type: 'email' },
  { key: 'phone', label: 'Contact number', type: 'tel' }, { key: 'principalName', label: 'Principal name' },
  { key: 'schoolType', label: 'School type' }, { key: 'board', label: 'Board affiliation' },
  { key: 'address', label: 'Address' }, { key: 'city', label: 'City' },
  { key: 'state', label: 'State / province' }, { key: 'country', label: 'Country' },
  { key: 'postalCode', label: 'Postal code' }, { key: 'website', label: 'Website', type: 'url' },
];
const fieldClass = 'mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100';

export default function SchoolDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [school, setSchool] = useState<School | null>(null);
  const [form, setForm] = useState<SchoolFields | null>(null);
  const [administrators, setAdministrators] = useState<Administrator[]>([]);
  const [logo, setLogo] = useState<File | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [schoolResult, adminResult] = await Promise.all([
        apiRequest<{ data: School }>(`/super-admin/schools/${params.id}`),
        apiRequest<{ data: Administrator[] }>(`/super-admin/schools/${params.id}/administrators`),
      ]);
      setSchool(schoolResult.data);
      const { name, email, phone, address, city, state, country, postalCode, website, principalName, schoolType, board } = schoolResult.data;
      setForm({ name, email: email || '', phone: phone || '', address: address || '', city: city || '', state: state || '', country: country || '', postalCode: postalCode || '', website: website || '', principalName: principalName || '', schoolType: schoolType || '', board: board || '' });
      setAdministrators(adminResult.data);
    } catch (err) {
      setError((err as Error).message || 'Unable to load school details.');
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  useEffect(() => { void load(); }, [load]);

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!form) return;
    setSaving(true);
    setError('');
    setNotice('');
    try {
      await apiRequest(`/super-admin/schools/${params.id}`, { method: 'PUT', body: JSON.stringify(form) });
      if (logo) {
        const body = new FormData();
        body.append('logo', logo);
        const uploadResult = await apiRequest<{ data: { logo: string } }>(`/super-admin/schools/${params.id}/logo`, { method: 'POST', body });
        setSchool((current) => current ? { ...current, logo: uploadResult.data.logo } : current);
        setLogo(null);
      }
      setNotice('School details saved.');
      await load();
    } catch (err) {
      setError((err as Error).message || 'Unable to save school details.');
    } finally {
      setSaving(false);
    }
  }

  async function changeStatus(status: string) {
    if (!school) return;
    setError('');
    setNotice('');
    try {
      await apiRequest(`/super-admin/schools/${school._id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });
      setNotice(`${school.name} is now ${status}.`);
      await load();
    } catch (err) {
      setError((err as Error).message || 'Unable to update school status.');
    }
  }

  async function archive() {
    if (!school || !window.confirm(`Archive ${school.name}? Schools with associated records cannot be deleted.`)) return;
    setError('');
    try {
      const result = await apiRequest<{ message?: string }>(`/super-admin/schools/${school._id}`, { method: 'DELETE' });
      setNotice(result.message || 'School archived.');
      router.push('/super-admin/schools');
    } catch (err) {
      setError((err as Error).message || 'Unable to archive school.');
    }
  }

  function chooseLogo(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    if (file && !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      event.target.value = '';
      setLogo(null);
      setError('Choose a JPEG, PNG, or WebP image.');
      return;
    }
    if (file && file.size > 2 * 1024 * 1024) {
      event.target.value = '';
      setLogo(null);
      setError('Logo must be 2 MB or smaller.');
      return;
    }
    setError('');
    setLogo(file);
  }

  return (
    <SuperAdminLayout>
      <div className="mb-6">
        <Link href="/super-admin/schools" className="text-sm font-medium text-indigo-700 hover:text-indigo-900">← All schools</Link>
        <div className="mt-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-medium text-indigo-700">School profile</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">{loading ? 'Loading school…' : school?.name || 'School details'}</h1>
            {school && <p className="mt-2 text-sm text-slate-500">{school.schoolId} · Registered {new Date(school.createdAt).toLocaleDateString()}</p>}
          </div>
          {school && <div className="flex items-center gap-2">
            <span className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${school.status === 'active' ? 'bg-emerald-50 text-emerald-700' : school.status === 'suspended' ? 'bg-rose-50 text-rose-700' : 'bg-slate-100 text-slate-600'}`}>{school.status}</span>
            <select value={school.status} onChange={(event) => void changeStatus(event.target.value)} aria-label="Change school status" className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700">
              <option value="active">Active</option><option value="inactive">Inactive</option><option value="suspended">Suspended</option>
            </select>
          </div>}
        </div>
      </div>

      {error && <div role="alert" className="mb-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}
      {notice && <div role="status" className="mb-5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</div>}

      {school && <section className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[['Students', school.counts?.students], ['Teachers', school.counts?.teachers], ['Parents', school.counts?.parents], ['Classes', school.counts?.classes]].map(([label, count]) => (
          <article key={String(label)} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">{label}</p><p className="mt-2 text-2xl font-bold">{Number(count || 0).toLocaleString()}</p></article>
        ))}
      </section>}

      {form && <form onSubmit={save} className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(280px,0.8fr)]">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <h2 className="text-lg font-semibold">School information</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {fields.map(({ key, label, type }) => <label key={key} className="text-sm font-medium text-slate-700">{label}<input type={type || 'text'} maxLength={key === 'name' ? 160 : 300} value={form[key] || ''} onChange={(event) => setForm((current) => current ? { ...current, [key]: event.target.value } : current)} className={fieldClass} /></label>)}
          </div>
          <div className="mt-6 flex justify-end"><button type="submit" disabled={saving} className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60">{saving ? 'Saving…' : 'Save changes'}</button></div>
        </section>

        <div className="space-y-6">
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="font-semibold">School logo</h2>
            {school?.logo && <img src={school.logo} alt={`${school.name} logo`} className="mt-4 h-20 w-20 rounded-lg border border-slate-200 bg-white object-contain p-2" />}
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={chooseLogo} className="mt-4 block w-full text-sm text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-slate-700" />
            <p className="mt-2 text-xs text-slate-500">{logo ? logo.name : 'JPEG, PNG, or WebP up to 2 MB.'}</p>
            {logo && <button type="submit" disabled={saving} className="mt-3 rounded-lg border border-indigo-200 px-3 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-50 disabled:opacity-60">Upload and save</button>}
          </section>
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="font-semibold">School administrators</h2>
            <p className="mt-1 text-sm text-slate-500">Accounts with access to this school.</p>
            <div className="mt-4 space-y-3">
              {administrators.length === 0 && <p className="text-sm text-slate-500">No administrator accounts found.</p>}
              {administrators.map((administrator) => <div key={administrator._id} className="rounded-lg border border-slate-100 bg-slate-50 p-3"><p className="text-sm font-semibold">{administrator.name}</p><p className="mt-0.5 break-all text-xs text-slate-600">{administrator.email}</p>{administrator.phone && <p className="mt-0.5 text-xs text-slate-500">{administrator.phone}</p>}<span className={`mt-2 inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${administrator.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-200 text-slate-600'}`}>{administrator.isActive ? 'Active' : 'Disabled'}</span></div>)}
            </div>
          </section>
          <section className="rounded-xl border border-rose-200 bg-white p-5 shadow-sm">
            <h2 className="font-semibold text-rose-800">Archive school</h2>
            <p className="mt-1 text-sm text-slate-500">Archiving is only allowed when this school has no linked records. Otherwise, suspend it to preserve data.</p>
            <button type="button" onClick={() => void archive()} className="mt-4 rounded-lg border border-rose-300 px-3 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-50">Archive school</button>
          </section>
        </div>
      </form>}
    </SuperAdminLayout>
  );
}
