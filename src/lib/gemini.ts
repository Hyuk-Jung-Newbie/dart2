import { FinancialItem, formatAmount, parseAmount } from './dart';

export function buildFinancialSummary(items: FinancialItem[]): string {
  const cfs = items.filter((i) => i.fs_div === 'CFS');
  const target = cfs.length > 0 ? cfs : items;

  const get = (accountNm: string, field: keyof FinancialItem = 'thstrm_amount') => {
    const item = target.find((i) => i.account_nm === accountNm);
    return item ? parseAmount(item[field] as string) : 0;
  };

  const year = target[0]?.bsns_year ?? '';
  const thstrm = target[0]?.thstrm_nm ?? '당기';
  const frmtrm = target[0]?.frmtrm_nm ?? '전기';

  const lines = [
    `[${year}년 재무 요약]`,
    `구분: ${cfs.length > 0 ? '연결재무제표' : '개별재무제표'}`,
    '',
    `=재무상태표 (${thstrm} / ${frmtrm})=`,
    `자산총계: ${formatAmount(get('자산총계'))} / ${formatAmount(get('자산총계', 'frmtrm_amount'))}`,
    `부채총계: ${formatAmount(get('부채총계'))} / ${formatAmount(get('부채총계', 'frmtrm_amount'))}`,
    `자본총계: ${formatAmount(get('자본총계'))} / ${formatAmount(get('자본총계', 'frmtrm_amount'))}`,
    `유동자산: ${formatAmount(get('유동자산'))} / ${formatAmount(get('유동자산', 'frmtrm_amount'))}`,
    `이익잉여금: ${formatAmount(get('이익잉여금'))} / ${formatAmount(get('이익잉여금', 'frmtrm_amount'))}`,
    '',
    `=손익계산서 (${thstrm})=`,
    `매출액: ${formatAmount(get('매출액'))}`,
    `영업이익: ${formatAmount(get('영업이익'))}`,
    `당기순이익: ${formatAmount(get('당기순이익(손실)'))}`,
  ];

  return lines.join('\n');
}

export async function analyzeWithGemini(summary: string, companyName: string): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('GEMINI_API_KEY가 설정되지 않았습니다.');

  const prompt = `당신은 친절한 재무 분석 전문가입니다. 아래 ${companyName}의 재무 데이터를 중학생도 이해할 수 있는 쉬운 한국어로 분석해주세요.

다음 4가지 항목으로 나누어 각각 2~3문장씩 설명하세요:
1. 💰 회사 규모 (자산·부채·자본 규모)
2. 📈 수익성 (매출, 영업이익, 순이익이 얼마나 좋은가)
3. 🛡️ 안전성 (빚이 많은지, 재무 건전성은 어떤가)
4. 🚀 성장성 (전년 대비 얼마나 성장했는가)

마지막에 ⭐ 한 줄 요약도 추가해주세요.

---
${summary}
---

분석 결과를 위 형식(1. 2. 3. 4. ⭐)에 맞게 한국어로만 작성하세요.`;

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.7, maxOutputTokens: 1024 },
      }),
    }
  );

  if (!res.ok) {
    const errText = await res.text();
    let detail = '';
    try {
      const errJson = JSON.parse(errText);
      detail = errJson?.error?.message ?? errText;
    } catch {
      detail = errText;
    }

    if (res.status === 429) {
      throw new Error('Gemini API 할당량 초과입니다. 잠시 후 다시 시도하거나, Google AI Studio에서 API 키 할당량을 확인해주세요.');
    }
    if (res.status === 400) {
      throw new Error(`요청 오류: ${detail}`);
    }
    throw new Error(`Gemini API 오류 (${res.status}): ${detail.slice(0, 200)}`);
  }

  const data = await res.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '분석 결과를 가져올 수 없습니다.';
}
