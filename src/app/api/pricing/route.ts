import { NextResponse } from 'next/server';
import { getMergedPricing } from '@/lib/pricing';
import { getActiveSemester } from '@/lib/server/academicTerm';

/** Public catalog: bundled defaults merged with admin-set prices + active Grade 1 term. */
export async function GET() {
  try {
    const pricing = await getMergedPricing();
    const activeSemester = getActiveSemester();
    return NextResponse.json({ pricing, activeSemester });
  } catch {
    return NextResponse.json({ error: 'pricing_unavailable' }, { status: 500 });
  }
}
