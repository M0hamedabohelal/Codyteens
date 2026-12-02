import { NextResponse } from 'next/server';
import { getMergedPricing } from '@/lib/pricing';
import { getActiveSemester } from '@/lib/server/academicTermStore';
import { getAccessControlPolicy } from '@/lib/server/accessControlStore';

/** Public catalog: bundled defaults merged with admin-set prices, active Grade 1 term, and access overrides. */
export async function GET() {
  try {
    const pricing = await getMergedPricing();
    const activeSemester = getActiveSemester();
    const accessPolicy = getAccessControlPolicy();
    return NextResponse.json({ pricing, activeSemester, accessPolicy });
  } catch {
    return NextResponse.json({ error: 'pricing_unavailable' }, { status: 500 });
  }
}
