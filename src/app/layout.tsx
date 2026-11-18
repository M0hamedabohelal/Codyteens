import type { Metadata } from 'next';
import { Alexandria, IBM_Plex_Sans_Arabic, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { RootProviders } from '@/shell/RootProviders';

const fontTitle = Alexandria({
  subsets: ['arabic', 'latin'],
  weight: ['600', '700'],
  variable: '--font-title',
  display: 'swap',
});

const fontBody = IBM_Plex_Sans_Arabic({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '600'],
  variable: '--font-body',
  display: 'swap',
});

const fontMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'منصة المتفوق | CodeWay للثانوية العامة',
  description: 'منصة تعليمية متكاملة لطلاب الصفين الأول والثاني الثانوي — شرح نواتج التعلم، محاكي كتابة الكود العملي، وبنك أسئلة مطابق لامتحانات التابلت.',
  icons: {
    icon: '/favicon.ico',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="ar"
      dir="rtl"
      suppressHydrationWarning
      className={`${fontTitle.variable} ${fontBody.variable} ${fontMono.variable}`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `if (typeof window !== 'undefined' && location.hash.startsWith('#/')) { history.replaceState(null, '', location.hash.slice(1)); }`,
          }}
        />
      </head>
      <body className="bg-bg text-ink min-h-screen antialiased selection:bg-primary-soft selection:text-primary">
        <RootProviders>
          {children}
        </RootProviders>
      </body>
    </html>
  );
}
