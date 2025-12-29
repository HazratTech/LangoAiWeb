import localFont from 'next/font/local';
import { Noto_Nastaliq_Urdu } from 'next/font/google';

export const indoPak = localFont({
    src: './IndoPak.ttf',
    variable: '--font-indopak',
    display: 'swap',
});

export const notoNastaliq = Noto_Nastaliq_Urdu({
    subsets: ['arabic'],
    weight: ['400', '700'],
    variable: '--font-noto-nastaliq',
    display: 'swap',
});
