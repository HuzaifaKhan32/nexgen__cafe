import type { Metadata } from 'next';
import { Barlow_Condensed, Radio_Canada_Big, Source_Code_Pro } from 'next/font/google';
import './globals.css';

const barlowCondensed = Barlow_Condensed({
  subsets: ['latin'],
  weight: ['700', '800', '900'],
  variable: '--font-barlow-condensed',
  display: 'swap',
});

const radioCanadaBig = Radio_Canada_Big({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-radio-canada-big',
  display: 'swap',
});

const sourceCodePro = Source_Code_Pro({
  subsets: ['latin'],
  weight: ['600'],
  variable: '--font-source-code-pro',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'NEXGEN ARENA & CAFE — Play. Eat. Repeat.',
  description:
    'Sports arena, PS5 & Counter-Strike gaming, indoor tables, and late-night café fuel open daily 4 PM – 5 AM.',
  icons: {
    icon: '/nexgen-removebg-preview.png',
  },
  openGraph: {
    title: 'NEXGEN ARENA & CAFE — Play. Eat. Repeat.',
    description:
      'Sports arena, PS5 & Counter-Strike gaming, indoor tables, and late-night café fuel open daily 4 PM – 5 AM.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'NEXGEN ARENA & CAFE — Play. Eat. Repeat.',
    description:
      'Sports arena, PS5 & Counter-Strike gaming, indoor tables, and late-night café fuel open daily 4 PM – 5 AM.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`dark scroll-smooth ${barlowCondensed.variable} ${radioCanadaBig.variable} ${sourceCodePro.variable}`}
    >
      <body
        suppressHydrationWarning
        className="min-h-screen bg-ground text-on-ground font-body antialiased selection:bg-crimson-red selection:text-on-crimson-red"
      >
        {children}
      </body>
    </html>
  );
}
