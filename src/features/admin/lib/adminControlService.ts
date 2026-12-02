import type { AcademicSemesterId } from '@/lib/academicTermPolicy';
import type { AccessControlPolicy } from '@/lib/accessControlPolicy';

export interface AdminStudentRecord {
  id: string;
  name: string;
  email: string;
  gradeId: string;
  studentPhone: string;
  parentPhone: string;
  subscriptionType: 'none' | 'unit' | 'term';
  subscribedUnitIds: string[];
  createdAt: number;
}

export interface AccessControlOverviewResponse {
  activeSemester: AcademicSemesterId;
  policy: AccessControlPolicy;
}

export interface UpdateStudentAccessPayload {
  studentId: string;
  gradeId?: 'grade-1' | 'grade-2';
  subscriptionType?: 'none' | 'unit' | 'term';
  subscribedUnitIds?: string[];
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      typeof data?.message === 'string' && data.message
        ? data.message
        : `Request failed (${res.status})`,
    );
  }
  return data as T;
}

/**
 * Unified client service adapter for Admin dashboard control actions.
 * Currently backed by Next.js API routes + SQLite; swap BASE_PREFIX or individual
 * endpoints when connecting the external backend without rewriting UI components.
 */
export const adminControlService = {
  async getAccessControl(): Promise<AccessControlOverviewResponse> {
    return requestJson<AccessControlOverviewResponse>('/api/admin/access-control', {
      cache: 'no-store',
    });
  },

  async saveAccessControl(
    policy: AccessControlPolicy,
    activeSemester?: AcademicSemesterId,
  ): Promise<AccessControlOverviewResponse & { success: true }> {
    return requestJson<AccessControlOverviewResponse & { success: true }>(
      '/api/admin/access-control',
      {
        method: 'PUT',
        body: JSON.stringify({ policy, activeSemester }),
      },
    );
  },

  async setActiveSemester(
    activeSemester: AcademicSemesterId,
  ): Promise<{ success: boolean; activeSemester: AcademicSemesterId }> {
    return requestJson<{ success: boolean; activeSemester: AcademicSemesterId }>(
      '/api/admin/term',
      {
        method: 'POST',
        body: JSON.stringify({ activeSemester }),
      },
    );
  },

  async updateStudentAccess(
    payload: UpdateStudentAccessPayload,
  ): Promise<{ success: boolean; message: string; student: AdminStudentRecord }> {
    return requestJson<{ success: boolean; message: string; student: AdminStudentRecord }>(
      '/api/admin/students',
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      },
    );
  },
};
