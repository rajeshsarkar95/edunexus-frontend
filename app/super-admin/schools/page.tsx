'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { apiRequest } from '@/lib/api';
import SuperAdminLayout from '@/components/super-admin/SuperAdminLayout';

type School = {
  _id: string;
  name: string;
  schoolId: string;
  email?: string;
  city?: string;
  status: string;
  createdAt: string;
  counts?: { students: number; teachers: number };
};
type SchoolResponse = { data: School[]; total: number; page: number; pages: number };

function statusStyle(status: string) {
  if (status === 'active') return 'bg-emerald-50 text-emerald-700';
  if (status === 'suspended') return 'bg-rose-50 text-rose-700';
  return 'bg-slate-100 text-slate-600';
}

export default function SchoolsPage() {
  const [schools, setSchools] = useState<School[]>([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadSchools = useCallback(async (nextPage: number, query: string, filter: string) => {
    setLoading(true);
    setError('');
    const params = new URLSearchParams({ page: String(nextPage), limit: '20' });
    if (query.trim()) params.set('search', query.trim());
    if (filter) params.set('status', filter);
    try {
      const result = await apiRequest<SchoolResponse>(`/super-admin/schools?${params.toString()}`);
      setSchools(result.data);
      setTotal(result.total);
      setPage(result.page);
      setPages(Math.max(1, result.pages));
    } catch (err) {
      setError((err as Error).message || 'Unable to load schools.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadSchools(1, '', ''); }, [loadSchools]);

  function submitSearch(event: FormEvent) {
    event.preventDefault();
    void loadSchools(1, search, status);
  }

  async function changeStatus(school: School, nextStatus: string) {
    setError('');
    setNotice('');
    try {
      await apiRequest(`/super-admin/schools/${school._id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      });
      setNotice(`${school.name} is now ${nextStatus}.`);
      await loadSchools(page, search, status);
    } catch (err) {
      setError((err as Error).message || 'Unable to update school status.');
    }
  }

  async function deleteSchool(school: School) {
    if (!window.confirm(`Archive ${school.name}? Schools with associated records cannot be deleted; their data will remain protected.`)) return;
    setError('');
    setNotice('');
    try {
      const result = await apiRequest<{ message?: string }>(`/super-admin/schools/${school._id}`, { method: 'DELETE' });
      setNotice(result.message || `${school.name} was archived.`);
      await loadSchools(page, search, status);
    } catch (err) {
      setError((err as Error).message || 'Unable to archive school.');
    }
  }

  return (
    <SuperAdminLayout>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-indigo-700">School network</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">All schools</h1>
          <p className="mt-2 text-sm text-slate-500">{total.toLocaleString()} registered {total === 1 ? 'school' : 'schools'}</p>
        </div>
        <Link href="/super-admin/schools/new" className="rounded-lg bg-indigo-600 px-4 py-2.5 text-center text-sm font-semibold text-white shadow-sm hover:bg-indigo-700">Register school</Link>
      </div>

      {error && <div role="alert" className="mt-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}
      {notice && <div role="status" className="mt-5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</div>}

      <section className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <form onSubmit={submitSearch} className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:p-5">
          <div className="relative min-w-0 flex-1">
            <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search schools by name, ID, email, or city" className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" />
          </div>
          <select value={status} onChange={(event) => { setStatus(event.target.value); void loadSchools(1, search, event.target.value); }} className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" aria-label="Filter by school status">
            <option value="">All statuses</option><option value="active">Active</option><option value="inactive">Inactive</option><option value="suspended">Suspended</option>
          </select>
          <button type="submit" className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Search</button>
        </form>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr><th className="px-5 py-3 font-semibold">School</th><th className="px-5 py-3 font-semibold">Contact</th><th className="px-5 py-3 font-semibold">Students / teachers</th><th className="px-5 py-3 font-semibold">Status</th><th className="px-5 py-3 font-semibold">Registered</th><th className="px-5 py-3 font-semibold">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {!loading && schools.length === 0 && <tr><td colSpan={6} className="px-5 py-12 text-center text-slate-500">No schools match these filters.</td></tr>}
              {schools.map((school) => (
                <tr key={school._id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-4"><Link className="font-semibold text-slate-900 hover:text-indigo-700" href={`/super-admin/schools/${school._id}`}>{school.name}</Link><p className="mt-0.5 text-xs text-slate-500">{school.schoolId}</p></td>
                  <td className="px-5 py-4 text-slate-600"><span className="block">{school.email || '—'}</span><span className="mt-0.5 block text-xs">{school.city || 'Location not set'}</span></td>
                  <td className="px-5 py-4 text-slate-600">{(school.counts?.students ?? 0).toLocaleString()} / {(school.counts?.teachers ?? 0).toLocaleString()}</td>
                  <td className="px-5 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${statusStyle(school.status)}`}>{school.status}</span></td>
                  <td className="px-5 py-4 text-slate-600">{new Date(school.createdAt).toLocaleDateString()}</td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <Link href={`/super-admin/schools/${school._id}`} className="rounded-md border border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">Details</Link>
                      <select value={school.status} onChange={(event) => void changeStatus(school, event.target.value)} aria-label={`Change ${school.name} status`} className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs font-medium text-slate-700">
                        <option value="active">Active</option><option value="inactive">Inactive</option><option value="suspended">Suspended</option>
                      </select>
                      <button type="button" onClick={() => void deleteSchool(school)} className="rounded-md border border-rose-200 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50">Archive</button>
                    </div>
                  </td>
                </tr>
              ))}
              {loading && <tr><td colSpan={6} className="px-5 py-12 text-center text-slate-500">Loading schools…</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <span>Page {page} of {pages}</span>
          <div className="flex gap-2">
            <button type="button" disabled={page <= 1 || loading} onClick={() => void loadSchools(page - 1, search, status)} className="rounded-lg border border-slate-300 px-3 py-2 font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40">Previous</button>
            <button type="button" disabled={page >= pages || loading} onClick={() => void loadSchools(page + 1, search, status)} className="rounded-lg border border-slate-300 px-3 py-2 font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40">Next</button>
          </div>
        </div>
      </section>
    </SuperAdminLayout>
  );
}
