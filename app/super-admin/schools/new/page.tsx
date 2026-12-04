'use client';

import { ChangeEvent, FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { apiRequest } from '@/lib/api';
import SuperAdminLayout from '@/components/super-admin/SuperAdminLayout';

type SchoolForm = {
  name: string; email: string; phone: string; address: string; city: string; state: string;
  country: string; postalCode: string; website: string; principalName: string;
  schoolType: string; board: string; adminName: string; adminEmail: string; adminPhone: string; password: string;
};
const emptyForm: SchoolForm = {
  name: '', email: '', phone: '', address: '', city: '', state: '', country: '', postalCode: '',
  website: '', principalName: '', schoolType: '', board: '', adminName: '', adminEmail: '',
  adminPhone: '', password: '',
};
const fieldClass = 'mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100';

export default function RegisterSchoolPage() {
  const router = useRouter();
  const [form, setForm] = useState(emptyForm);
  const [logo, setLogo] = useState<File | null>(null);
  const [logoError, setLogoError] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [created, setCreated] = useState(false);
  const [createdSchoolId, setCreatedSchoolId] = useState('');

  function update(field: keyof SchoolForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function chooseLogo(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    setLogoError('');
    if (file && !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      event.target.value = '';
      setLogo(null);
      setLogoError('Choose a JPEG, PNG, or WebP image.');
      return;
    }
    if (file && file.size > 2 * 1024 * 1024) {
      event.target.value = '';
      setLogo(null);
      setLogoError('Logo must be 2 MB or smaller.');
      return;
    }
    setLogo(file);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const result = await apiRequest<{ data: { school: { _id: string } } }>('/super-admin/schools', {
        method: 'POST',
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          phone: form.phone,
          address: form.address,
          city: form.city,
          state: form.state,
          country: form.country,
          postalCode: form.postalCode,
          website: form.website,
          principalName: form.principalName,
          schoolType: form.schoolType,
          board: form.board,
          administrator: {
            name: form.adminName,
            email: form.adminEmail,
            phone: form.adminPhone,
            password: form.password,
          },
        }),
      });
      setCreated(true);
      setCreatedSchoolId(result.data.school._id);
      setForm((current) => ({ ...current, password: '' }));
      if (logo) {
        const body = new FormData();
        body.append('logo', logo);
        try {
          await apiRequest(`/super-admin/schools/${result.data.school._id}/logo`, { method: 'POST', body });
        } catch (uploadError) {
          setError(`School was created, but the logo upload failed: ${(uploadError as Error).message}`);
          setLoading(false);
          return;
        }
      }
      router.push(`/super-admin/schools/${result.data.school._id}`);
    } catch (submitError) {
      setError((submitError as Error).message || 'Unable to register school.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <SuperAdminLayout>
      <div className="mb-6">
        <Link href="/super-admin/schools" className="text-sm font-medium text-indigo-700 hover:text-indigo-900">← All schools</Link>
        <p className="mt-5 text-sm font-medium text-indigo-700">School network</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Register a school</h1>
        <p className="mt-2 text-sm text-slate-500">Create the school profile and its first school administrator.</p>
      </div>
      {error && <div role="alert" className={`mb-5 rounded-lg border px-4 py-3 text-sm ${created ? 'border-amber-200 bg-amber-50 text-amber-800' : 'border-rose-200 bg-rose-50 text-rose-700'}`}>{error}{createdSchoolId && <Link href={`/super-admin/schools/${createdSchoolId}`} className="ml-2 font-semibold underline">Open the created school</Link>}</div>}

      <form onSubmit={submit} className="space-y-6">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <h2 className="text-lg font-semibold">School profile</h2>
          <p className="mt-1 text-sm text-slate-500">School identification, location, and contact details.</p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className="text-sm font-medium text-slate-700 sm:col-span-2">School name <span className="text-rose-600">*</span><input required maxLength={160} value={form.name} onChange={(e) => update('name', e.target.value)} className={fieldClass} autoComplete="organization" /></label>
            <label className="text-sm font-medium text-slate-700">School email<input type="email" value={form.email} onChange={(e) => update('email', e.target.value)} className={fieldClass} /></label>
            <label className="text-sm font-medium text-slate-700">Contact number<input type="tel" value={form.phone} onChange={(e) => update('phone', e.target.value)} className={fieldClass} /></label>
            <label className="text-sm font-medium text-slate-700">Principal name<input value={form.principalName} onChange={(e) => update('principalName', e.target.value)} className={fieldClass} /></label>
            <label className="text-sm font-medium text-slate-700">School type<input placeholder="Public, private, etc." value={form.schoolType} onChange={(e) => update('schoolType', e.target.value)} className={fieldClass} /></label>
            <label className="text-sm font-medium text-slate-700">Board affiliation<input placeholder="CBSE, ICSE, etc." value={form.board} onChange={(e) => update('board', e.target.value)} className={fieldClass} /></label>
            <label className="text-sm font-medium text-slate-700 sm:col-span-2 lg:col-span-3">Address<input value={form.address} onChange={(e) => update('address', e.target.value)} className={fieldClass} autoComplete="street-address" /></label>
            <label className="text-sm font-medium text-slate-700">City<input value={form.city} onChange={(e) => update('city', e.target.value)} className={fieldClass} autoComplete="address-level2" /></label>
            <label className="text-sm font-medium text-slate-700">State / province<input value={form.state} onChange={(e) => update('state', e.target.value)} className={fieldClass} autoComplete="address-level1" /></label>
            <label className="text-sm font-medium text-slate-700">Country<input value={form.country} onChange={(e) => update('country', e.target.value)} className={fieldClass} autoComplete="country-name" /></label>
            <label className="text-sm font-medium text-slate-700">Postal code<input value={form.postalCode} onChange={(e) => update('postalCode', e.target.value)} className={fieldClass} autoComplete="postal-code" /></label>
            <label className="text-sm font-medium text-slate-700">Website<input type="url" placeholder="https://" value={form.website} onChange={(e) => update('website', e.target.value)} className={fieldClass} /></label>
            <label className="text-sm font-medium text-slate-700 sm:col-span-2 lg:col-span-3">School logo <span className="font-normal text-slate-500">(optional, JPEG/PNG/WebP, up to 2 MB)</span><input type="file" accept="image/jpeg,image/png,image/webp" onChange={chooseLogo} className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white text-sm text-slate-600 file:mr-4 file:border-0 file:bg-slate-100 file:px-4 file:py-2.5 file:font-semibold file:text-slate-700 hover:file:bg-slate-200" />{logo && <span className="mt-1 block text-xs text-slate-500">{logo.name}</span>}{logoError && <span className="mt-1 block text-xs text-rose-700">{logoError}</span>}</label>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <h2 className="text-lg font-semibold">School administrator</h2>
          <p className="mt-1 text-sm text-slate-500">This account will manage the new school. Use a unique email and a strong password.</p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium text-slate-700">Administrator name <span className="text-rose-600">*</span><input required value={form.adminName} onChange={(e) => update('adminName', e.target.value)} className={fieldClass} autoComplete="name" /></label>
            <label className="text-sm font-medium text-slate-700">Administrator email <span className="text-rose-600">*</span><input required type="email" value={form.adminEmail} onChange={(e) => update('adminEmail', e.target.value)} className={fieldClass} autoComplete="email" /></label>
            <label className="text-sm font-medium text-slate-700">Administrator phone<input type="tel" value={form.adminPhone} onChange={(e) => update('adminPhone', e.target.value)} className={fieldClass} autoComplete="tel" /></label>
            <label className="text-sm font-medium text-slate-700">Temporary password <span className="text-rose-600">*</span><input required minLength={12} type="password" value={form.password} onChange={(e) => update('password', e.target.value)} className={fieldClass} autoComplete="new-password" /><span className="mt-1 block text-xs font-normal text-slate-500">At least 12 characters. Share it securely with the administrator.</span></label>
          </div>
        </section>

        <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
          <Link href="/super-admin/schools" className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-center text-sm font-semibold text-slate-700 hover:bg-slate-50">Cancel</Link>
          <button type="submit" disabled={loading || created} className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60">{loading ? 'Creating school…' : created ? 'School created' : 'Create school'}</button>
        </div>
      </form>
    </SuperAdminLayout>
  );
}
