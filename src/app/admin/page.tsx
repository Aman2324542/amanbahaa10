'use client';
import { useState } from 'react';
import {
  Users, BookOpen, Trophy, Library, Trash2, ShieldCheck, ShieldOff, BarChart3,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { store } from '@/lib/store';
import { Card, Badge, Button, Input, useToast } from '@/components/ui';
import { fmtDate } from '@/lib/utils';

export default function AdminPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [, force] = useState(0);
  const reload = () => force((n) => n + 1);
  const [search, setSearch] = useState('');

  const users = store.getUsers();
  const filteredUsers = users.filter((u) =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  // Aggregate stats
  let totalSubjects = 0, totalTasks = 0, totalQuizzes = 0, totalResources = 0, totalSessions = 0;
  users.forEach((u) => {
    totalSubjects += store.subjects.list(u.id).length;
    totalTasks += store.tasks.list(u.id).length;
    totalQuizzes += store.quizzes.list(u.id).length;
    totalResources += store.resources.list(u.id).length;
    totalSessions += store.focusSessions.list(u.id).length;
  });

  function toggleRole(id: string, current: string) {
    if (id === user?.id) {
      toast.show('لا يمكن تغيير دورك', 'error');
      return;
    }
    store.updateUser(id, { role: current === 'admin' ? 'student' : 'admin' });
    toast.show('تم التحديث');
    reload();
  }

  function delUser(id: string) {
    if (id === user?.id) {
      toast.show('لا يمكن حذف نفسك', 'error');
      return;
    }
    if (!confirm('تأكيد حذف المستخدم؟')) return;
    store.deleteUser(id);
    toast.show('تم الحذف');
    reload();
  }

  const stats = [
    { label: 'المستخدمون', value: users.length, icon: Users, color: 'from-blue-500 to-cyan-500' },
    { label: 'المواد', value: totalSubjects, icon: BookOpen, color: 'from-violet-500 to-purple-500' },
    { label: 'الاختبارات', value: totalQuizzes, icon: Trophy, color: 'from-yellow-500 to-orange-500' },
    { label: 'المصادر', value: totalResources, icon: Library, color: 'from-emerald-500 to-green-500' },
    { label: 'المهام', value: totalTasks, icon: BarChart3, color: 'from-pink-500 to-red-500' },
    { label: 'جلسات التركيز', value: totalSessions, icon: BarChart3, color: 'from-indigo-500 to-blue-500' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-2xl font-bold">لوحة الإدارة</h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((s, i) => {
          const Icon = s.icon;
          return (
            <Card key={i}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-400">{s.label}</p>
                  <p className="mt-1 text-2xl font-bold">{s.value}</p>
                </div>
                <div className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${s.color} text-white`}>
                  <Icon size={20} />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <Card>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-bold">إدارة المستخدمين</h2>
          <Input
            placeholder="بحث بالاسم أو البريد"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full sm:w-64"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-navy-700 text-right text-slate-400">
                <th className="pb-3 pr-2">الاسم</th>
                <th className="pb-3 pr-2">البريد</th>
                <th className="pb-3 pr-2">الدور</th>
                <th className="pb-3 pr-2">النقاط</th>
                <th className="pb-3 pr-2">التسجيل</th>
                <th className="pb-3">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((u) => (
                <tr key={u.id} className="border-b border-navy-800/60">
                  <td className="py-3 pr-2 font-medium">{u.name}</td>
                  <td className="py-3 pr-2 text-slate-400">{u.email}</td>
                  <td className="py-3 pr-2">
                    <Badge color={u.role === 'admin' ? 'purple' : 'blue'}>
                      {u.role === 'admin' ? 'مدير' : 'طالب'}
                    </Badge>
                  </td>
                  <td className="py-3 pr-2">{u.points}</td>
                  <td className="py-3 pr-2 text-slate-400">{fmtDate(u.createdAt)}</td>
                  <td className="py-3">
                    <div className="flex gap-1">
                      <button
                        onClick={() => toggleRole(u.id, u.role)}
                        className="rounded-lg p-2 hover:bg-navy-700"
                        title="تغيير الدور"
                      >
                        {u.role === 'admin' ? <ShieldOff size={16} /> : <ShieldCheck size={16} />}
                      </button>
                      <button
                        onClick={() => delUser(u.id)}
                        className="rounded-lg p-2 text-red-400 hover:bg-red-500/10"
                        title="حذف"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
