import { NextResponse } from 'next/server'
import { fetchFeed } from '@/src/lib/ig'

export async function GET() {
  const feed = await fetchFeed(1)
  const sample = feed[0]
  return NextResponse.json({
    ok: true,
    status: 'UP',
    node: process.version,
    now: new Date().toISOString(),
    sample,
  })
}
