'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { FinancialItem, parseAmount } from '@/lib/dart';

interface Props {
  items: FinancialItem[];
  fsDiv: 'CFS' | 'OFS';
}

const TRILLION = 1_000_000_000_000;

function toTrillion(v: number) {
  return Math.round((v / TRILLION) * 10) / 10;
}

const COLORS = { assets: '#3b82f6', liabilities: '#ef4444', equity: '#22c55e' };

export default function BalanceSheetChart({ items, fsDiv }: Props) {
  const filtered = items.filter((i) => i.fs_div === fsDiv && i.sj_div === 'BS');

  const get = (accountNm: string, field: 'thstrm_amount' | 'frmtrm_amount' | 'bfefrmtrm_amount') => {
    const item = filtered.find((i) => i.account_nm === accountNm);
    return item ? toTrillion(parseAmount(item[field])) : 0;
  };

  const first = filtered[0];
  if (!first) return <div className="text-slate-400 text-center py-8">재무상태표 데이터가 없습니다.</div>;

  const data = [
    {
      name: first.bfefrmtrm_nm?.replace(' 기말', '') ?? '전전기',
      자산: get('자산총계', 'bfefrmtrm_amount'),
      부채: get('부채총계', 'bfefrmtrm_amount'),
      자본: get('자본총계', 'bfefrmtrm_amount'),
    },
    {
      name: first.frmtrm_nm?.replace(' 기말', '') ?? '전기',
      자산: get('자산총계', 'frmtrm_amount'),
      부채: get('부채총계', 'frmtrm_amount'),
      자본: get('자본총계', 'frmtrm_amount'),
    },
    {
      name: first.thstrm_nm?.replace(' 기말', '') ?? '당기',
      자산: get('자산총계', 'thstrm_amount'),
      부채: get('부채총계', 'thstrm_amount'),
      자본: get('자본총계', 'thstrm_amount'),
    },
  ].filter((d) => d.자산 > 0 || d.부채 > 0 || d.자본 > 0);

  return (
    <div>
      <h3 className="font-semibold text-slate-700 mb-3 text-sm">재무상태표 (단위: 조원)</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
          <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} />
          <YAxis tick={{ fontSize: 11, fill: '#64748b' }} tickFormatter={(v) => `${v}조`} />
          <Tooltip
            formatter={(v, name) => [`${(v as number).toFixed(1)}조원`, name as string]}
            contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '13px' }}
          />
          <Legend wrapperStyle={{ fontSize: '13px' }} />
          <Bar dataKey="자산" fill={COLORS.assets} radius={[4, 4, 0, 0]} />
          <Bar dataKey="부채" fill={COLORS.liabilities} radius={[4, 4, 0, 0]} />
          <Bar dataKey="자본" fill={COLORS.equity} radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
