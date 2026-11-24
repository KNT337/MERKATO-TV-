import { db } from './db.ts';

export const ADMIN_ROLES = [
  'Owner / Super Admin',
  'General Manager',
  'Product Manager',
  'Order Manager',
  'TV Producer',
  'Customer Support',
  'Accountant',
] as const;

export type AdminRole = (typeof ADMIN_ROLES)[number];

export const ADMIN_PERMISSIONS = [
  'dashboard.view',
  'products.manage',
  'categories.manage',
  'inventory.manage',
  'orders.view',
  'orders.manage',
  'customers.view',
  'tv.manage',
  'qr.manage',
  'promotions.manage',
  'payments.view',
  'payments.manage',
  'delivery.manage',
  'reports.view',
  'staff.manage',
  'settings.view',
  'settings.manage',
] as const;

export type AdminPermission = (typeof ADMIN_PERMISSIONS)[number];

export const ROLE_PERMISSION_MATRIX: Record<AdminRole, AdminPermission[]> = {
  'Owner / Super Admin': [...ADMIN_PERMISSIONS],
  'General Manager': [
    'dashboard.view',
    'products.manage',
    'categories.manage',
    'inventory.manage',
    'orders.view',
    'orders.manage',
    'customers.view',
    'tv.manage',
    'qr.manage',
    'promotions.manage',
    'payments.view',
    'delivery.manage',
    'reports.view',
    'settings.view',
  ],
  'Product Manager': [
    'dashboard.view',
    'products.manage',
    'categories.manage',
    'inventory.manage',
    'qr.manage',
  ],
  'Order Manager': [
    'dashboard.view',
    'orders.view',
    'orders.manage',
    'customers.view',
    'delivery.manage',
  ],
  'TV Producer': [
    'dashboard.view',
    'tv.manage',
    'qr.manage',
    'promotions.manage',
  ],
  'Customer Support': [
    'dashboard.view',
    'orders.view',
    'customers.view',
  ],
  Accountant: [
    'dashboard.view',
    'orders.view',
    'payments.view',
    'reports.view',
  ],
};

export function normalizeAdminRole(rawRole: string | undefined | null): AdminRole | null {
  if (!rawRole) return null;
  if (rawRole === 'Super Administrator' || rawRole === 'Owner / Super Admin') {
    return 'Owner / Super Admin';
  }
  return (ADMIN_ROLES as readonly string[]).includes(rawRole) ? (rawRole as AdminRole) : null;
}

export function isOwnerRole(rawRole: string | undefined | null): boolean {
  return normalizeAdminRole(rawRole) === 'Owner / Super Admin';
}

export function getEffectivePermissions(
  rawRole: string | undefined | null,
  customPermissions: string[] = []
): AdminPermission[] {
  const role = normalizeAdminRole(rawRole);
  if (!role) return [];
  if (role === 'Owner / Super Admin') {
    return [...ADMIN_PERMISSIONS];
  }
  const base = new Set<AdminPermission>(ROLE_PERMISSION_MATRIX[role] || ['dashboard.view']);
  for (const perm of customPermissions) {
    // Only Owner / Super Admin may hold staff.manage
    if (perm !== 'staff.manage' && (ADMIN_PERMISSIONS as readonly string[]).includes(perm)) {
      base.add(perm as AdminPermission);
    }
  }
  return Array.from(base);
}

export function hasAnyPermission(
  rawRole: string | undefined | null,
  customPermissions: string[],
  requiredPermissions: string[]
): boolean {
  const role = normalizeAdminRole(rawRole);
  if (!role) return false;
  if (role === 'Owner / Super Admin') return true;
  if (requiredPermissions.length === 0) return true;
  const effective = getEffectivePermissions(role, customPermissions);
  return requiredPermissions.some((reqPerm) => effective.includes(reqPerm as AdminPermission));
}

export function logAdminActivity(params: {
  actorId: number | null;
  actorName: string;
  actorRole: string;
  action: string;
  target: string;
  details: string;
}) {
  try {
    db.prepare(
      `INSERT INTO admin_activity_logs (actor_id, actor_name, actor_role, action, target, details, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).run(
      params.actorId,
      params.actorName,
      params.actorRole,
      params.action,
      params.target,
      params.details,
      new Date().toISOString()
    );
  } catch (err) {
    console.error('Failed to record admin activity:', err);
  }
}
