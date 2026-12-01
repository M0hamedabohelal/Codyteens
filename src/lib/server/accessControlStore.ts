import { getSetting, setSetting } from '@/lib/server/db';
import {
  DEFAULT_ACCESS_CONTROL_POLICY,
  sanitizeAccessControlPolicy,
  type AccessControlPolicy,
} from '@/lib/accessControl';

export const ACCESS_CONTROL_SETTING_KEY = 'access_control_policy';

export function getAccessControlPolicy(): AccessControlPolicy {
  try {
    const raw = getSetting(ACCESS_CONTROL_SETTING_KEY);
    if (!raw) return DEFAULT_ACCESS_CONTROL_POLICY;
    const parsed = JSON.parse(raw);
    return sanitizeAccessControlPolicy(parsed);
  } catch {
    return DEFAULT_ACCESS_CONTROL_POLICY;
  }
}

export function setAccessControlPolicy(policy: unknown): AccessControlPolicy {
  const sanitized = sanitizeAccessControlPolicy(policy);
  const next: AccessControlPolicy = {
    ...sanitized,
    updatedAt: Date.now(),
  };
  setSetting(ACCESS_CONTROL_SETTING_KEY, JSON.stringify(next));
  return next;
}
