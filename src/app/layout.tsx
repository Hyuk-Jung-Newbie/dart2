import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'DART 재무 분석 서비스',
  description: '누구나 쉽게 이해하는 한국 상장기업 재무 데이터 분석 — OpenDART + Gemini AI',
  openGraph: {
    title: 'DART 재무 분석 서비스',
    description: '누구나 쉽게 이해하는 한국 상장기업 재무 데이터 분석',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}
