import { ArrowLeft, Database, Layers, ShieldAlert, ShieldCheck } from 'lucide-react';
import React from 'react';
import { useAdminAuth } from '../context/AdminAuthContext';
import { PERMISSION_LABELS, type AdminRouteMeta } from '../types';

interface AdminStagePlaceholderPageProps {
  routeMeta: AdminRouteMeta;
}

export const AdminStagePlaceholderPage: React.FC<AdminStagePlaceholderPageProps> = ({ routeMeta }) => {
  const { staffUser, overview, hasPermission, isOwner, navigate } = useAdminAuth();

  const permitted = routeMeta.ownerOnly
    ? isOwner
    : hasPermission(routeMeta.requiredPermissions);

  if (!permitted) {
    return (
      <div className="bg-white rounded-xl border border-red-200 p-8 max-w-xl mx-auto my-8 text-center">
        <ShieldAlert className="w-10 h-10 text-red-600 mx-auto mb-3" />
        <h2 className="text-lg font-bold text-[#172D45]">Access Denied for Current Role</h2>
        <p className="text-sm text-[#6B7280] mt-2">
          Your role (<span className="font-semibold text-[#E87500]">{staffUser?.role}</span>) does not include clearance for{' '}
          <span className="font-semibold text-[#172D45]">{routeMeta.label}</span>.
        </p>
        <div className="mt-4 text-xs text-[#6B7280]">
          Required permission:{' '}
          <span className="font-mono text-[#172D45]">
            {routeMeta.requiredPermissions.join(' OR ')}
          </span>
        </div>
        <button
          type="button"
          onClick={() => navigate('/admin')}
          className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#172D45] text-white text-xs font-semibold cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Return to Dashboard Overview</span>
        </button>
      </div>
    );
  }

  const liveCount =
    overview && routeMeta.metricKey
      ? overview.module_counts[routeMeta.metricKey]
      : null;

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-[#E8EBF0] p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="p-3 rounded-xl bg-[#F7941D]/10 text-[#E87500] shrink-0">
              <Layers className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#172D45] text-white">
                  Stage 1 Route Verified
                </span>
                <span className="text-xs font-mono text-[#6B7280]">{routeMeta.path}</span>
              </div>
              <h2 className="text-xl font-bold text-[#172D45] mt-2">{routeMeta.label}</h2>
              <p className="text-sm text-[#6B7280] mt-1 max-w-2xl">{routeMeta.description}</p>
            </div>
          </div>

          {liveCount !== null && (
            <div className="px-4 py-3 rounded-xl bg-[#F7F8FA] border border-[#E8EBF0] text-right">
              <span className="text-[11px] font-semibold text-[#6B7280] block">
                {routeMeta.metricLabel || 'Database Records'}
              </span>
              <span className="text-2xl font-bold font-mono tabular-nums text-[#172D45]">
                {liveCount.toLocaleString('en-US')}
              </span>
            </div>
          )}
        </div>

        <div className="mt-6 pt-6 border-t border-[#E8EBF0] grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-[#F7F8FA] border border-[#E8EBF0]">
            <div className="flex items-center gap-2 text-xs font-bold text-[#172D45]">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>RBAC Security Clearance Verified</span>
            </div>
            <p className="text-xs text-[#6B7280] mt-1.5">
              Authorized for <span className="font-semibold text-[#172D45]">{staffUser?.role}</span> via:
            </p>
            <ul className="mt-2 space-y-1">
              {routeMeta.requiredPermissions.map((perm) => (
                <li key={perm} className="text-xs font-mono text-[#E87500]">
                  • {perm} — {PERMISSION_LABELS[perm]}
                </li>
              ))}
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-[#F7F8FA] border border-[#E8EBF0]">
            <div className="flex items-center gap-2 text-xs font-bold text-[#172D45]">
              <Database className="w-4 h-4 text-[#F7941D]" />
              <span>Next Build Stage Scope</span>
            </div>
            <p className="text-xs text-[#6B7280] mt-1.5 leading-relaxed">
              This route, navigation link, database connection, and server permission guard are live for Stage 1. Full interactive management tools for{' '}
              <span className="font-semibold text-[#172D45]">{routeMeta.label}</span> will be implemented in the subsequent build stage without placeholder controls.
            </p>
          </div>
        </div>

        <div className="mt-6">
          <button
            type="button"
            onClick={() => navigate('/admin')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#172D45] hover:bg-[#172D45]/90 text-white text-xs font-semibold cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#F7941D]" />
            <span>Back to Dashboard Overview</span>
          </button>
        </div>
      </div>
    </div>
  );
};
