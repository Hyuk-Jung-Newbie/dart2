'use client';

import { useRouter } from 'next/navigation';
import { Building2, TrendingUp } from 'lucide-react';

export interface Company {
  corp_code: string;
  corp_name: string;
  corp_eng_name: string;
  stock_code: string;
  modify_date: string;
}

interface Props {
  company: Company;
  query: string;
}

function highlight(text: string, query: string) {
  if (!query) return text;
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="bg-yellow-200 text-yellow-900 rounded px-0.5">{text.slice(idx, idx + query.length)}</mark>
      {text.slice(idx + query.length)}
    </>
  );
}

export default function CompanyCard({ company, query }: Props) {
  const router = useRouter();

  return (
    <button
      onClick={() => router.push(`/company/${company.corp_code}`)}
      className="w-full text-left p-4 rounded-xl border border-slate-200 bg-white hover:border-blue-400 hover:shadow-md transition-all duration-200 group"
    >
      <div className="flex items-start gap-3">
        <div className="p-2 rounded-lg bg-blue-50 group-hover:bg-blue-100 transition-colors">
          <Building2 className="w-5 h-5 text-blue-600" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-slate-800 text-base">
              {highlight(company.corp_name, query)}
            </span>
            {company.stock_code && company.stock_code.trim() !== '' && (
              <span className="flex items-center gap-1 text-xs bg-green-50 text-green-700 border border-green-200 rounded-full px-2 py-0.5">
                <TrendingUp className="w-3 h-3" />
                {highlight(company.stock_code, query)}
              </span>
            )}
          </div>
          <p className="text-sm text-slate-500 mt-0.5 truncate">
            {highlight(company.corp_eng_name, query)}
          </p>
          <p className="text-xs text-slate-400 mt-1">고유번호 {company.corp_code}</p>
        </div>
      </div>
    </button>
  );
}
