import { NextResponse } from 'next/server';
import { getMergedPricing } from '@/lib/pricing';

/** Public catalog: bundled defaults merged with admin-set prices. */
export async function GET() {
  try {
    const pricing = await getMergedPricing();
    return NextResponse.json({ pricing });
  } catch {
    return NextResponse.json({ error: 'pricing_unavailable' }, { status: 500 });
  }
}
