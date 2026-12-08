import type { Metadata } from 'next';
import { Bricolage_Grotesque, Public_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-display',
  display: 'swap',
});

const publicSans = Public_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Specwright — Client Requirements & Specification Workbench',
  description:
    'Structured client interview playbook, workflow mapper, testable requirements register, and engineering handoff specification builder.',
  openGraph: {
    title: 'Specwright — Client Requirements & Specification Workbench',
    description:
      'Structured client interview playbook, workflow mapper, testable requirements register, and engineering handoff specification builder.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Specwright — Client Requirements & Specification Workbench',
    description:
      'Structured client interview playbook, workflow mapper, testable requirements register, and engineering handoff specification builder.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${bricolage.variable} ${publicSans.variable} ${jetbrainsMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="bg-slate-50 text-slate-900 font-sans antialiased selection:bg-blue-100 selection:text-blue-900"
      >
        {children}
      </body>
    </html>
  );
}
