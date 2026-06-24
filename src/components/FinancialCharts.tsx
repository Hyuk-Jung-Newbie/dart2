'use client';

import { useState } from 'react';
import { FinancialItem, formatAmount, parseAmount } from '@/lib/dart';
import BalanceSheetChart from './BalanceSheetChart';
import IncomeStatementChart from './IncomeStatementChart';

interface Props {
  items: FinancialItem[];
}

const KEY_ACCOUNTS = ['자산총계', '부채총계', '자본총계', '매출액', '영업이익', '당기순이익(손실)'];

export default function FinancialCharts({ items }: Props) {
  const [fsDiv, setFsDiv] = useState<'CFS' | 'OFS'>(() => {
    return items.some((i) => i.fs_div === 'CFS') ? 'CFS' : 'OFS';
  });

  const hasCFS = items.some((i) => i.fs_div === 'CFS');
  const hasOFS = items.some((i) => i.fs_div === 'OFS');

  const filtered = items.filter((i) => i.fs_div === fsDiv);

  const summary = KEY_ACCOUNTS.map((nm) => {
    const item =
      nm === '당기순이익(손실)'
        ? filtered.find((i) => i.account_nm === nm && parseInt(i.ord) < 40)
        : filtered.find((i) => i.account_nm === nm);
    return { nm, item };
  }).filter((x) => x.item);

  return (
    <div className="space-y-6">
      {(hasCFS && hasOFS) && (
        <div className="flex gap-2">
          {hasCFS && (
            <button
              onClick={() => setFsDiv('CFS')}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                fsDiv === 'CFS'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              연결재무제표
            </button>
          )}
          {hasOFS && (
            <button
              onClick={() => setFsDiv('OFS')}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                fsDiv === 'OFS'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              개별재무제표
            </button>
          )}
        </div>
      )}

      {summary.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {summary.map(({ nm, item }) => (
            <div key={nm} className="bg-slate-50 rounded-xl p-3 border border-slate-100">
              <p className="text-xs text-slate-500 mb-1">{nm}</p>
              <p className="font-bold text-slate-800 text-base">
                {formatAmount(parseAmount(item!.thstrm_amount))}
              </p>
              {item!.frmtrm_amount && (
                <p className="text-xs text-slate-400 mt-0.5">
                  전기: {formatAmount(parseAmount(item!.frmtrm_amount))}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          <BalanceSheetChart items={items} fsDiv={fsDiv} />
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          <IncomeStatementChart items={items} fsDiv={fsDiv} />
        </div>
      </div>
    </div>
  );
}
