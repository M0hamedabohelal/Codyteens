import { NextResponse, type NextRequest } from 'next/server';
import { requireAdmin, adminDenied } from '@/lib/adminGuard';
import { getAdminStats } from '@/lib/server/adminStats';

/**
 * P1-B: Admin dashboard data — now reads exclusively from SQLite.
 * No more data inconsistency between store.json and the database.
 */
export async function GET(request: NextRequest) {
  const admin = await requireAdmin(request);
  if (!admin) return adminDenied();

  const data = await getAdminStats();

  return NextResponse.json(data);
}
