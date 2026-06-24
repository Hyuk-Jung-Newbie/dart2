'use client';

import { useState } from 'react';
import { Sparkles, Loader2, ChevronDown } from 'lucide-react';
import { FinancialItem } from '@/lib/dart';

interface Props {
  items: FinancialItem[];
  companyName: string;
}

const SECTION_ICONS: Record<string, string> = {
  '💰': 'bg-yellow-50 border-yellow-200',
  '📈': 'bg-green-50 border-green-200',
  '🛡️': 'bg-blue-50 border-blue-200',
  '🚀': 'bg-purple-50 border-purple-200',
  '⭐': 'bg-orange-50 border-orange-200',
};

function parseAnalysis(text: string) {
  const sections: { icon: string; title: string; content: string }[] = [];
  const lines = text.split('\n').filter((l) => l.trim());

  let current: { icon: string; title: string; content: string } | null = null;

  for (const line of lines) {
    const match = line.match(/^([💰📈🛡️🚀⭐])\s*(.+)/u);
    if (match) {
      if (current) sections.push(current);
      current = { icon: match[1], title: match[2], content: '' };
    } else if (current) {
      current.content += (current.content ? ' ' : '') + line.trim();
    }
  }
  if (current) sections.push(current);
  return sections;
}

export default function AIAnalysis({ items, companyName }: Props) {
  const [analysis, setAnalysis] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);

  const analyze = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items, companyName }),
      });

      const text = await res.text();
      let data: { analysis?: string; error?: string };
      try {
        data = JSON.parse(text);
      } catch {
        throw new Error(`서버 응답 파싱 오류: ${text.slice(0, 200)}`);
      }

      if (!res.ok) throw new Error(data.error ?? `서버 오류 (${res.status})`);
      setAnalysis(data.analysis ?? '');
      setOpen(true);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : '알 수 없는 오류');
    } finally {
      setLoading(false);
    }
  };

  const sections = analysis ? parseAnalysis(analysis) : [];

  return (
    <div className="rounded-2xl border border-purple-200 bg-gradient-to-br from-purple-50 to-indigo-50 p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-purple-600" />
          <h3 className="font-bold text-slate-800">AI 재무 분석</h3>
          <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">Gemini 2.0 Flash</span>
        </div>
        {analysis && (
          <button onClick={() => setOpen(!open)} className="text-slate-400 hover:text-slate-600">
            <ChevronDown className={`w-5 h-5 transition-transform ${open ? 'rotate-180' : ''}`} />
          </button>
        )}
      </div>

      {!analysis && !loading && (
        <div className="text-center py-2">
          <p className="text-sm text-slate-500 mb-3">
            AI가 {companyName}의 재무 데이터를 쉽게 설명해드립니다
          </p>
          <button
            onClick={analyze}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-medium text-sm transition-colors"
          >
            <Sparkles className="w-4 h-4" />
            AI 분석 시작
          </button>
        </div>
      )}

      {loading && (
        <div className="flex items-center justify-center gap-2 py-4 text-purple-600">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span className="text-sm">Gemini가 분석 중입니다...</span>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 space-y-2">
          <p className="font-semibold text-red-700 text-sm">⚠️ AI 분석 오류</p>
          <p className="text-red-600 text-sm">{error}</p>
          {error.includes('할당량') && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mt-2 text-xs text-amber-800 space-y-1">
              <p className="font-semibold">해결 방법</p>
              <ol className="list-decimal list-inside space-y-0.5">
                <li><a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer" className="underline">Google AI Studio</a>에서 새 API 키 발급</li>
                <li>또는 기존 프로젝트에서 결제 계정 연결</li>
                <li><code className="bg-amber-100 px-1 rounded">.env.local</code>의 <code className="bg-amber-100 px-1 rounded">GEMINI_API_KEY</code> 교체 후 재시작</li>
              </ol>
            </div>
          )}
          <button
            onClick={analyze}
            className="text-xs text-purple-500 hover:text-purple-700 underline mt-1"
          >
            다시 시도
          </button>
        </div>
      )}

      {analysis && open && (
        <div className="space-y-3 mt-2">
          {sections.length > 0 ? (
            sections.map((s, i) => {
              const colorClass = SECTION_ICONS[s.icon] ?? 'bg-slate-50 border-slate-200';
              return (
                <div key={i} className={`rounded-xl border p-4 ${colorClass}`}>
                  <p className="font-semibold text-slate-800 mb-1 text-sm">
                    {s.icon} {s.title}
                  </p>
                  <p className="text-slate-700 text-sm leading-relaxed">{s.content}</p>
                </div>
              );
            })
          ) : (
            <div className="prose prose-sm text-slate-700 whitespace-pre-wrap">{analysis}</div>
          )}
          <button
            onClick={analyze}
            className="text-xs text-purple-500 hover:text-purple-700 underline mt-1"
          >
            다시 분석
          </button>
        </div>
      )}
    </div>
  );
}
