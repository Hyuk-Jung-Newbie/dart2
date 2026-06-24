'use client';

import { useEffect, useMemo, useState } from 'react';
import { BarChart3, TrendingUp } from 'lucide-react';
import SearchBar from '@/components/SearchBar';
import CompanyCard, { Company } from '@/components/CompanyCard';

export default function HomePage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/corp_data.json')
      .then((r) => r.json())
      .then((data: Company[]) => {
        setCompanies(data);
        setLoading(false);
      });
  }, []);

  const results = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.trim().toLowerCase();
    return companies
      .filter(
        (c) =>
          c.corp_name.toLowerCase().includes(q) ||
          c.corp_eng_name.toLowerCase().includes(q) ||
          c.stock_code.includes(q) ||
          c.corp_code.includes(q)
      )
      .slice(0, 30);
  }, [query, companies]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="max-w-4xl mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="p-3 rounded-2xl bg-blue-600 shadow-lg">
              <BarChart3 className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-slate-800">DART 재무 분석</h1>
          </div>
          <p className="text-slate-500 text-lg mt-2">
            누구나 쉽게 이해하는 한국 상장기업 재무 데이터 분석 서비스
          </p>
          <div className="flex items-center justify-center gap-4 mt-3 text-sm text-slate-400">
            <span className="flex items-center gap-1">
              <TrendingUp className="w-4 h-4" />
              {loading ? '로딩 중...' : `${companies.length.toLocaleString()}개 기업`}
            </span>
            <span>•</span>
            <span>OpenDART 공식 데이터</span>
            <span>•</span>
            <span>AI 분석 제공</span>
          </div>
        </div>

        <SearchBar value={query} onChange={setQuery} />

        <div className="mt-6">
          {loading && (
            <div className="text-center text-slate-400 py-8">기업 데이터를 불러오는 중...</div>
          )}

          {!loading && !query && (
            <div className="text-center py-12">
              <p className="text-slate-400 text-base">검색어를 입력하면 기업 목록이 나타납니다</p>
              <p className="text-slate-300 text-sm mt-1">예: 삼성전자, 카카오, LG, 005930</p>
            </div>
          )}

          {!loading && query && results.length === 0 && (
            <div className="text-center py-12 text-slate-400">
              &quot;{query}&quot;에 해당하는 기업을 찾을 수 없습니다.
            </div>
          )}

          {results.length > 0 && (
            <div>
              <p className="text-sm text-slate-400 mb-3 pl-1">
                검색 결과 {results.length}개{results.length === 30 ? ' (상위 30개)' : ''}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {results.map((company) => (
                  <CompanyCard key={company.corp_code} company={company} query={query} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
