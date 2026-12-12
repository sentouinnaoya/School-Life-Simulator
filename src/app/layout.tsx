import type { Metadata } from 'next';
import { Caveat, Kaushan_Script, M_PLUS_Rounded_1c } from 'next/font/google';
import { StoreProvider } from '@/store/StoreProvider';
import './globals.css';

const mPlusRounded = M_PLUS_Rounded_1c({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-m-plus-rounded',
  display: 'swap',
});

const kaushan = Kaushan_Script({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-kaushan',
  display: 'swap',
});

const caveat = Caveat({
  subsets: ['latin'],
  weight: ['500', '700'],
  variable: '--font-caveat',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'School Life Simulator — Sakura Academy',
  description: 'Explore · Interact · Make Memories. An original offline 2D anime school-life RPG.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${mPlusRounded.variable} ${kaushan.variable} ${caveat.variable}`}
    >
      <body className="antialiased">
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
