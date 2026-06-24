export type ReportCode = '11011' | '11012' | '11013' | '11014';

export const REPORT_CODE_LABELS: Record<ReportCode, string> = {
  '11011': '사업보고서',
  '11012': '반기보고서',
  '11013': '1분기보고서',
  '11014': '3분기보고서',
};

export interface FinancialItem {
  rcept_no: string;
  reprt_code: string;
  bsns_year: string;
  corp_code: string;
  stock_code: string;
  fs_div: 'CFS' | 'OFS';
  fs_nm: string;
  sj_div: 'BS' | 'IS';
  sj_nm: string;
  account_nm: string;
  thstrm_nm: string;
  thstrm_dt: string;
  thstrm_amount: string;
  thstrm_add_amount?: string;
  frmtrm_nm: string;
  frmtrm_dt: string;
  frmtrm_amount: string;
  frmtrm_add_amount?: string;
  bfefrmtrm_nm?: string;
  bfefrmtrm_dt?: string;
  bfefrmtrm_amount?: string;
  ord: string;
  currency: string;
}

export interface DartApiResponse {
  status: string;
  message: string;
  list?: FinancialItem[];
}

export function parseAmount(amount: string | undefined): number {
  if (!amount) return 0;
  return parseInt(amount.replace(/,/g, ''), 10) || 0;
}

export function formatAmount(amount: number): string {
  if (Math.abs(amount) >= 1_000_000_000_000) {
    return `${(amount / 1_000_000_000_000).toFixed(1)}조`;
  }
  if (Math.abs(amount) >= 100_000_000) {
    return `${(amount / 100_000_000).toFixed(0)}억`;
  }
  return amount.toLocaleString('ko-KR');
}

export function formatAmountTrillion(amount: number): number {
  return Math.round(amount / 100_000_000) / 10000;
}

export const BS_ACCOUNTS = ['자산총계', '부채총계', '자본총계', '유동자산', '비유동자산', '유동부채', '비유동부채', '자본금', '이익잉여금'];
export const IS_ACCOUNTS = ['매출액', '영업이익', '법인세차감전 순이익', '당기순이익(손실)'];
