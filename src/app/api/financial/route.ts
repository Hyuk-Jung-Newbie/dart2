import { NextRequest, NextResponse } from 'next/server';
import { DartApiResponse, ReportCode } from '@/lib/dart';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const corp_code = searchParams.get('corp_code');
  const bsns_year = searchParams.get('bsns_year');
  const reprt_code = searchParams.get('reprt_code') as ReportCode;

  if (!corp_code || !bsns_year || !reprt_code) {
    return NextResponse.json({ error: 'corp_code, bsns_year, reprt_code 파라미터가 필요합니다.' }, { status: 400 });
  }

  const apiKey = process.env.DART_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: 'DART_API_KEY가 설정되지 않았습니다.' }, { status: 500 });
  }

  const url = new URL('https://opendart.fss.or.kr/api/fnlttSinglAcnt.json');
  url.searchParams.set('crtfc_key', apiKey);
  url.searchParams.set('corp_code', corp_code);
  url.searchParams.set('bsns_year', bsns_year);
  url.searchParams.set('reprt_code', reprt_code);

  const res = await fetch(url.toString(), { next: { revalidate: 3600 } });
  if (!res.ok) {
    return NextResponse.json({ error: `OpenDART API 오류: ${res.status}` }, { status: 502 });
  }

  const data: DartApiResponse = await res.json();

  if (data.status !== '000') {
    return NextResponse.json({ error: data.message, status: data.status }, { status: 422 });
  }

  return NextResponse.json(data);
}
