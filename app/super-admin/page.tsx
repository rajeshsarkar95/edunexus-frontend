'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Activity, ArrowRight, Building2, GraduationCap, ShieldCheck, Users } from 'lucide-react';
import { apiRequest } from '@/lib/api';
import SuperAdminLayout from '@/components/super-admin/SuperAdminLayout';

type DashboardStats = {
  totalSchools: number;
  activeSchools: number;
  inactiveSchools: number;
  suspendedSchools: number;
  totalStudents: number;
  totalTeachers: number;
  totalAdmins: number;
};

type SchoolItem = {
  _id: string;
  name: string;
  schoolId: string;
  city?: string;
  status: string;
  createdAt: string;
  counts?: { students: number; teachers: number };
};

const statCards: { key: keyof DashboardStats; label: string; icon: typeof Building2; color: string }[] = [
  { key: 'totalSchools', label: 'Total schools', icon: Building2, color: 'bg-indigo-50 text-indigo-700' },
  { key: 'activeSchools', label: 'Active schools', icon: Activity, color: 'bg-emerald-50 text-emerald-700' },
  { key: 'inactiveSchools', label: 'Inactive schools', icon: Building2, color: 'bg-slate-100 text-slate-700' },
  { key: 'suspendedSchools', label: 'Suspended schools', icon: ShieldCheck, color: 'bg-rose-50 text-rose-700' },
  { key: 'totalStudents', label: 'Students', icon: GraduationCap, color: 'bg-sky-50 text-sky-700' },
  { key: 'totalTeachers', label: 'Teachers', icon: Users, color: 'bg-amber-50 text-amber-700' },
  { key: 'totalAdmins', label: 'School administrators', icon: ShieldCheck, color: 'bg-violet-50 text-violet-700' },
];

function statusStyle(status: string) {
  if (status === 'active') return 'bg-emerald-50 text-emerald-700';
  if (status === 'suspended') return 'bg-rose-50 text-rose-700';
  return 'bg-slate-100 text-slate-600';
}

export default function SuperAdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [schools, setSchools] = useState<SchoolItem[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiRequest<{ data: DashboardStats }>('/super-admin/dashboard'),
      apiRequest<{ data: SchoolItem[] }>('/super-admin/schools?limit=5'),
    ]).then(([dashboard, schoolList]) => {
      if (!active) return;
      setStats(dashboard.data);
      setSchools(schoolList.data);
    }).catch((err: Error) => {
      if (active) setError(err.message || 'Unable to load platform dashboard.');
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, []);

  return (
    <SuperAdminLayout>
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-indigo-700">Platform overview</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Welcome to EduManage</h1>
          <p className="mt-2 text-sm text-slate-500">Monitor schools and administrators across your network.</p>
        </div>
        <Link href="/super-admin/schools/new" className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700">
          Register a school
        </Link>
      </div>

      {error && <div role="alert" className="mb-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}

      <section aria-label="Platform statistics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map(({ key, label, icon: Icon, color }) => (
          <article key={key} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">{label}</span>
              <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${color}`}><Icon size={18} /></span>
            </div>
            <p className="mt-4 text-3xl font-bold tracking-tight">{loading ? <span className="text-slate-300">—</span> : (stats?.[key] ?? 0).toLocaleString()}</p>
          </article>
        ))}
      </section>

      <section className="mt-8 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
          <div>
            <h2 className="font-semibold">Recently registered schools</h2>
            <p className="mt-1 text-sm text-slate-500">The latest additions to your school network</p>
          </div>
          <Link href="/super-admin/schools" className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-700 hover:text-indigo-900">
            View all <ArrowRight size={16} />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr><th className="px-6 py-3 font-semibold">School</th><th className="px-6 py-3 font-semibold">Location</th><th className="px-6 py-3 font-semibold">Students</th><th className="px-6 py-3 font-semibold">Status</th><th className="px-6 py-3 font-semibold">Registered</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {!loading && schools.length === 0 && <tr><td colSpan={5} className="px-6 py-10 text-center text-slate-500">No schools registered yet.</td></tr>}
              {schools.map((school) => (
                <tr key={school._id} className="hover:bg-slate-50/70">
                  <td className="px-6 py-4"><Link className="font-semibold text-slate-900 hover:text-indigo-700" href={`/super-admin/schools/${school._id}`}>{school.name}</Link><p className="mt-0.5 text-xs text-slate-500">{school.schoolId}</p></td>
                  <td className="px-6 py-4 text-slate-600">{school.city || '—'}</td>
                  <td className="px-6 py-4 text-slate-600">{(school.counts?.students ?? 0).toLocaleString()}</td>
                  <td className="px-6 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${statusStyle(school.status)}`}>{school.status}</span></td>
                  <td className="px-6 py-4 text-slate-600">{new Date(school.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
              {loading && <tr><td colSpan={5} className="px-6 py-10 text-center text-slate-500">Loading schools…</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </SuperAdminLayout>
  );
}
