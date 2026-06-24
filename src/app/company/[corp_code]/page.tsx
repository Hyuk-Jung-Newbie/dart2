'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Building2, RefreshCw, AlertCircle } from 'lucide-react';
import { Company } from '@/components/CompanyCard';
import { FinancialItem, REPORT_CODE_LABELS, ReportCode } from '@/lib/dart';
import FinancialCharts from '@/components/FinancialCharts';
import AIAnalysis from '@/components/AIAnalysis';

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: CURRENT_YEAR - 2014 }, (_, i) => CURRENT_YEAR - 1 - i);

const REPORT_CODES: ReportCode[] = ['11011', '11012', '11013', '11014'];

export default function CompanyPage() {
  const params = useParams();
  const router = useRouter();
  const corpCode = params.corp_code as string;

  const [company, setCompany] = useState<Company | null>(null);
  const [year, setYear] = useState(String(CURRENT_YEAR - 1));
  const [reportCode, setReportCode] = useState<ReportCode>('11011');
  const [items, setItems] = useState<FinancialItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/corp_data.json')
      .then((r) => r.json())
      .then((data: Company[]) => {
        const found = data.find((c) => c.corp_code === corpCode);
        setCompany(found ?? null);
      });
  }, [corpCode]);

  const fetchFinancial = useCallback(async () => {
    setLoading(true);
    setError('');
    setItems([]);
    try {
      const res = await fetch(
        `/api/financial?corp_code=${corpCode}&bsns_year=${year}&reprt_code=${reportCode}`
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? '데이터를 불러올 수 없습니다.');
      setItems(data.list ?? []);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : '알 수 없는 오류');
    } finally {
      setLoading(false);
    }
  }, [corpCode, year, reportCode]);

  useEffect(() => {
    fetchFinancial();
  }, [fetchFinancial]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <button
          onClick={() => router.push('/')}
          className="flex items-center gap-2 text-slate-500 hover:text-slate-700 mb-6 text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          검색으로 돌아가기
        </button>

        {company && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 mb-6 shadow-sm">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-xl bg-blue-50">
                <Building2 className="w-7 h-7 text-blue-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-800">{company.corp_name}</h1>
                <p className="text-slate-500 text-sm mt-0.5">{company.corp_eng_name}</p>
                <div className="flex gap-3 mt-2 text-xs text-slate-400">
                  <span>고유번호: {company.corp_code}</span>
                  {company.stock_code && <span>종목코드: {company.stock_code}</span>}
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-6 shadow-sm">
          <div className="flex flex-wrap gap-3 items-center">
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-slate-600">사업연도</label>
              <select
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="border border-slate-200 rounded-lg px-3 py-1.5 text-sm text-slate-700 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {YEARS.map((y) => (
                  <option key={y} value={y}>{y}년</option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-slate-600">보고서</label>
              <select
                value={reportCode}
                onChange={(e) => setReportCode(e.target.value as ReportCode)}
                className="border border-slate-200 rounded-lg px-3 py-1.5 text-sm text-slate-700 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {REPORT_CODES.map((code) => (
                  <option key={code} value={code}>{REPORT_CODE_LABELS[code]}</option>
                ))}
              </select>
            </div>
            <button
              onClick={fetchFinancial}
              disabled={loading}
              className="flex items-center gap-1.5 px-4 py-1.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg text-sm font-medium transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              조회
            </button>
          </div>
        </div>

        {loading && (
          <div className="text-center py-16">
            <div className="inline-flex items-center gap-2 text-slate-500">
              <RefreshCw className="w-5 h-5 animate-spin" />
              <span>재무 데이터를 불러오는 중...</span>
            </div>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 shrink-0" />
            <div>
              <p className="font-medium text-red-700">데이터 조회 실패</p>
              <p className="text-sm text-red-600 mt-0.5">{error}</p>
              <p className="text-xs text-red-400 mt-1">
                해당 연도·보고서가 없거나 비상장사일 수 있습니다. 다른 연도나 보고서를 선택해보세요.
              </p>
            </div>
          </div>
        )}

        {!loading && !error && items.length > 0 && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <h2 className="font-bold text-slate-800 text-lg mb-4">
                {year}년 {REPORT_CODE_LABELS[reportCode]} 재무 현황
              </h2>
              <FinancialCharts items={items} />
            </div>

            {company && <AIAnalysis items={items} companyName={company.corp_name} />}
          </div>
        )}
      </div>
    </div>
  );
}
