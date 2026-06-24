import { NextRequest, NextResponse } from 'next/server';
import { FinancialItem } from '@/lib/dart';
import { analyzeWithGemini, buildFinancialSummary } from '@/lib/gemini';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { items, companyName }: { items: FinancialItem[]; companyName: string } = body;

  if (!items || !Array.isArray(items) || items.length === 0) {
    return NextResponse.json({ error: '재무 데이터가 없습니다.' }, { status: 400 });
  }
  if (!companyName) {
    return NextResponse.json({ error: '회사명이 필요합니다.' }, { status: 400 });
  }

  const summary = buildFinancialSummary(items);

  try {
    const analysis = await analyzeWithGemini(summary, companyName);
    return NextResponse.json({ analysis });
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : '알 수 없는 오류';
    console.error('[analyze] Gemini error:', message);
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
