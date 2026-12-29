import React from 'react';
import { Newsreader, Hanken_Grotesk, DM_Mono } from 'next/font/google';
import '../styles/global.css';

const newsreader = Newsreader({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-serif',
  display: 'swap',
});

const hankenGrotesk = Hanken_Grotesk({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const dmMono = DM_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata = {
  title: 'ZAHAYY — News, distilled to what matters',
  description:
    'Concise AI briefs from trusted sources, shaped around your interests and city.',
  icons: {
    icon: '/assets/favicon.ico',
  },
};

export const viewport = {
  themeColor: '#040914',
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${newsreader.variable} ${hankenGrotesk.variable} ${dmMono.variable}`}
    >
      <head>
        <meta name="business-profile-verification" content="_XasY7PRdQNKuhV8pp9D2zB5b_rK_PucNp_u8j1LVss"></meta>
      </head>
      <body>{children}</body>
    </html>
  );
}
