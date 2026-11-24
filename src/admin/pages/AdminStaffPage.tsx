import {
  AlertCircle,
  CheckCircle2,
  Lock,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserX,
} from 'lucide-react';
import React, { useState } from 'react';
import { useAdminAuth } from '../context/AdminAuthContext';
import {
  ADMIN_PERMISSIONS,
  ADMIN_ROLES,
  PERMISSION_LABELS,
  type AdminPermission,
  type AdminRole,
} from '../types';

export const AdminStaffPage: React.FC = () => {
  const { staffToken, staffUser, isOwner, overview, refreshOverview } = useAdminAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<AdminRole>('General Manager');
  const [customPermissions, setCustomPermissions] = useState<AdminPermission[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  if (!isOwner) {
    return (
      <div className="bg-white rounded-xl border border-red-200 p-8 max-w-xl mx-auto my-8 text-center">
        <ShieldAlert className="w-10 h-10 text-red-600 mx-auto mb-3" />
        <h2 className="text-lg font-bold text-[#172D45]">Owner Authorization Required</h2>
        <p className="text-sm text-[#6B7280] mt-2">
          Your current account role (<span className="font-semibold text-[#E87500]">{staffUser?.role}</span>) does not permit creating or modifying administrator accounts. Only an authorized{' '}
          <span className="font-semibold text-[#172D45]">Owner / Super Admin</span> may manage staff roles and permissions.
        </p>
      </div>
    );
  }

  const toggleExtraPermission = (perm: AdminPermission) => {
    setCustomPermissions((prev) =>
      prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm]
    );
  };

  const handleCreateStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffToken) return;
    setFeedback(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/staff', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${staffToken}`,
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password,
          role,
          permissions: customPermissions,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setFeedback({ type: 'err', text: data.error || 'Failed to create administrator.' });
        return;
      }
      setName('');
      setEmail('');
      setPassword('');
      setCustomPermissions([]);
      setFeedback({ type: 'ok', text: `Administrator (${role}) created and logged to database audit trail.` });
      await refreshOverview();
    } catch {
      setFeedback({ type: 'err', text: 'Network error creating administrator.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateStaff = async (
    id: number,
    patch: { role?: AdminRole; is_active?: boolean }
  ) => {
    if (!staffToken) return;
    setFeedback(null);
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/admin/staff/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${staffToken}`,
        },
        body: JSON.stringify(patch),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setFeedback({ type: 'err', text: data.error || 'Failed to update staff member.' });
        return;
      }
      setFeedback({ type: 'ok', text: 'Staff role / status updated in database.' });
      await refreshOverview();
    } catch {
      setFeedback({ type: 'err', text: 'Network error updating staff account.' });
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDeleteStaff = async (id: number, memberEmail: string) => {
    if (!staffToken) return;
    setFeedback(null);
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/admin/staff/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${staffToken}` },
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setFeedback({ type: 'err', text: data.error || 'Failed to remove administrator.' });
        return;
      }
      setFeedback({ type: 'ok', text: `Removed administrator account (${memberEmail}).` });
      await refreshOverview();
    } catch {
      setFeedback({ type: 'err', text: 'Network error deleting staff account.' });
    } finally {
      setUpdatingId(null);
    }
  };

  const staffList = overview?.staff || [];

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-white rounded-xl border border-[#E8EBF0] p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-[#F7941D]/10 text-[#E87500]">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[#172D45]">
              Owner Role &amp; Administrator Management
            </h2>
            <p className="text-xs text-[#6B7280] mt-0.5">
              Every role check and permission matrix is validated on the server and backed by SQLite (`staff_users`). Only{' '}
              <span className="font-semibold text-[#172D45]">Owner / Super Admin</span> accounts can modify access.
            </p>
          </div>
        </div>
        <span className="text-xs font-mono px-2.5 py-1 rounded bg-[#F7F8FA] border border-[#E8EBF0] text-[#172D45]">
          {staffList.length} {staffList.length === 1 ? 'account' : 'accounts'}
        </span>
      </div>

      {feedback && (
        <div
          role={feedback.type === 'err' ? 'alert' : 'status'}
          className={`p-3.5 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
            feedback.type === 'err'
              ? 'bg-red-50 border-red-200 text-red-700'
              : 'bg-emerald-50 border-emerald-200 text-emerald-700'
          }`}
        >
          {feedback.type === 'err' ? (
            <AlertCircle className="w-4 h-4 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Create Administrator Form */}
        <section className="lg:col-span-2 bg-white rounded-xl border border-[#E8EBF0] p-5">
          <h3 className="text-sm font-bold text-[#172D45] mb-1">Create Staff Administrator</h3>
          <p className="text-xs text-[#6B7280] mb-4">
            Assign one of the 7 official Merkato TV admin roles and optional additional permissions.
          </p>

          <form onSubmit={handleCreateStaff} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#172D45] mb-1">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Selamawit Tadesse"
                className="w-full px-3 py-2 rounded-lg border border-[#E8EBF0] bg-[#F7F8FA] text-sm focus:outline-none focus:border-[#F7941D]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#172D45] mb-1">Work Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="staff@merkatotv.et"
                className="w-full px-3 py-2 rounded-lg border border-[#E8EBF0] bg-[#F7F8FA] text-sm focus:outline-none focus:border-[#F7941D]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#172D45] mb-1">
                Initial Password (min 8 chars)
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="w-full px-3 py-2 rounded-lg border border-[#E8EBF0] bg-[#F7F8FA] text-sm focus:outline-none focus:border-[#F7941D]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#172D45] mb-1">Assigned Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as AdminRole)}
                className="w-full px-3 py-2 rounded-lg border border-[#E8EBF0] bg-[#F7F8FA] text-sm focus:outline-none focus:border-[#F7941D]"
              >
                {ADMIN_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            {role !== 'Owner / Super Admin' && (
              <div>
                <p className="text-xs font-semibold text-[#172D45] mb-1.5">
                  Optional Extra Permissions (beyond base role)
                </p>
                <div className="max-h-44 overflow-y-auto border border-[#E8EBF0] rounded-lg p-2.5 bg-[#F7F8FA] space-y-1.5">
                  {ADMIN_PERMISSIONS.filter((p) => p !== 'staff.manage').map((perm) => (
                    <label
                      key={perm}
                      className="flex items-center gap-2 text-xs text-[#202633] cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={customPermissions.includes(perm)}
                        onChange={() => toggleExtraPermission(perm)}
                        className="rounded border-[#E8EBF0] accent-[#F7941D]"
                      />
                      <span>{PERMISSION_LABELS[perm]}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 rounded-lg bg-[#F7941D] hover:bg-[#E87500] text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
            >
              <Plus className="w-4 h-4" />
              <span>{submitting ? 'Creating...' : 'Create Administrator'}</span>
            </button>
          </form>
        </section>

        {/* Active Staff Directory */}
        <section className="lg:col-span-3 bg-white rounded-xl border border-[#E8EBF0] p-5">
          <h3 className="text-sm font-bold text-[#172D45] mb-1">Registered Administrators</h3>
          <p className="text-xs text-[#6B7280] mb-4">
            Loaded live from `staff_users`. Changes take effect immediately on the next API request.
          </p>

          {staffList.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#E8EBF0] bg-[#F7F8FA] p-8 text-center">
              <Lock className="w-7 h-7 text-[#F7941D] mx-auto mb-2" />
              <p className="text-sm font-semibold text-[#172D45]">No Database Staff Rows Found</p>
              <p className="text-xs text-[#6B7280] mt-1">
                Create the first administrator account using the form on the left.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E8EBF0] text-[#6B7280]">
                    <th className="py-2.5 font-semibold">Administrator</th>
                    <th className="py-2.5 font-semibold">Role</th>
                    <th className="py-2.5 font-semibold">Status</th>
                    <th className="py-2.5 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8EBF0]">
                  {staffList.map((member) => {
                    const isSelf = staffUser?.id === member.id;
                    const busy = updatingId === member.id;
                    return (
                      <tr key={member.id}>
                        <td className="py-3 pr-3">
                          <p className="font-bold text-[#172D45]">
                            {member.name}
                            {isSelf && (
                              <span className="ml-1.5 text-[10px] px-1.5 py-0.5 rounded bg-[#F7941D]/15 text-[#E87500]">
                                You
                              </span>
                            )}
                          </p>
                          <p className="text-[11px] text-[#6B7280]">{member.email}</p>
                          <p className="text-[10px] font-mono text-[#6B7280] mt-0.5">
                            {member.effective_permissions.length} permissions active
                          </p>
                        </td>
                        <td className="py-3 pr-3">
                          <select
                            aria-label={`Change role for ${member.email}`}
                            disabled={busy || isSelf}
                            value={member.role}
                            onChange={(e) =>
                              handleUpdateStaff(member.id, { role: e.target.value as AdminRole })
                            }
                            className="px-2 py-1.5 rounded-lg border border-[#E8EBF0] bg-[#F7F8FA] text-xs font-semibold text-[#172D45] disabled:opacity-60"
                          >
                            {ADMIN_ROLES.map((r) => (
                              <option key={r} value={r}>
                                {r}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-3 pr-3">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold ${
                              member.is_active
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-red-50 text-red-700 border border-red-200'
                            }`}
                          >
                            {member.is_active ? 'Active' : 'Disabled'}
                          </span>
                        </td>
                        <td className="py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={busy || isSelf}
                              onClick={() =>
                                handleUpdateStaff(member.id, { is_active: !member.is_active })
                              }
                              title={member.is_active ? 'Disable account' : 'Reactivate account'}
                              className="p-1.5 rounded-lg border border-[#E8EBF0] hover:border-[#F7941D] text-[#172D45] disabled:opacity-40 cursor-pointer"
                            >
                              {member.is_active ? (
                                <UserX className="w-3.5 h-3.5 text-amber-600" />
                              ) : (
                                <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                              )}
                            </button>
                            <button
                              type="button"
                              disabled={busy || isSelf}
                              onClick={() => handleDeleteStaff(member.id, member.email)}
                              title="Remove administrator"
                              className="p-1.5 rounded-lg border border-[#E8EBF0] hover:bg-red-50 hover:border-red-200 text-red-600 disabled:opacity-40 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
