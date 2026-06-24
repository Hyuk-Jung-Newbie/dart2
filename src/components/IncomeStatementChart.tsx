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
  LineChart,
  Line,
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

const COLORS = { 매출액: '#6366f1', 영업이익: '#f59e0b', 당기순이익: '#10b981' };

export default function IncomeStatementChart({ items, fsDiv }: Props) {
  const filtered = items.filter((i) => i.fs_div === fsDiv && i.sj_div === 'IS');

  const netIncomeItem = filtered.find(
    (i) => i.account_nm === '당기순이익(손실)' && parseInt(i.ord) < 40
  );
  const get = (accountNm: string, field: 'thstrm_amount' | 'frmtrm_amount' | 'bfefrmtrm_amount') => {
    const item =
      accountNm === '당기순이익(손실)'
        ? netIncomeItem
        : filtered.find((i) => i.account_nm === accountNm);
    return item ? toTrillion(parseAmount(item[field])) : 0;
  };

  const first = filtered[0];
  if (!first) return <div className="text-slate-400 text-center py-8">손익계산서 데이터가 없습니다.</div>;

  const bfeLabel = first.bfefrmtrm_nm?.split(' ').slice(0, 2).join(' ') ?? '전전기';
  const frmLabel = first.frmtrm_nm?.split(' ').slice(0, 2).join(' ') ?? '전기';
  const thrLabel = first.thstrm_nm?.split(' ').slice(0, 2).join(' ') ?? '당기';

  const data = [
    {
      name: bfeLabel,
      매출액: get('매출액', 'bfefrmtrm_amount'),
      영업이익: get('영업이익', 'bfefrmtrm_amount'),
      당기순이익: get('당기순이익(손실)', 'bfefrmtrm_amount'),
    },
    {
      name: frmLabel,
      매출액: get('매출액', 'frmtrm_amount'),
      영업이익: get('영업이익', 'frmtrm_amount'),
      당기순이익: get('당기순이익(손실)', 'frmtrm_amount'),
    },
    {
      name: thrLabel,
      매출액: get('매출액', 'thstrm_amount'),
      영업이익: get('영업이익', 'thstrm_amount'),
      당기순이익: get('당기순이익(손실)', 'thstrm_amount'),
    },
  ].filter((d) => d.매출액 > 0 || d.영업이익 !== 0 || d.당기순이익 !== 0);

  return (
    <div>
      <h3 className="font-semibold text-slate-700 mb-3 text-sm">손익계산서 (단위: 조원)</h3>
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
          <Bar dataKey="매출액" fill={COLORS.매출액} radius={[4, 4, 0, 0]} />
          <Bar dataKey="영업이익" fill={COLORS.영업이익} radius={[4, 4, 0, 0]} />
          <Bar dataKey="당기순이익" fill={COLORS.당기순이익} radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
