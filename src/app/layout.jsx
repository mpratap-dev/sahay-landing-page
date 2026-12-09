import React from 'react';
import { Newsreader, Hanken_Grotesk } from 'next/font/google';
import '../styles/global.css';

const newsreader = Newsreader({
  subsets: ['latin'],
  weight: ['400', '500'],
  style: ['normal', 'italic'],
  variable: '--font-serif',
  display: 'swap',
});

const hankenGrotesk = Hanken_Grotesk({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-sans',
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
  themeColor: '#FFFFFF',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${newsreader.variable} ${hankenGrotesk.variable}`}>
      <head>
        <meta name="business-profile-verification" content="_XasY7PRdQNKuhV8pp9D2zB5b_rK_PucNp_u8j1LVss"></meta>
      </head>
      <body>{children}</body>
    </html>
  );
}
