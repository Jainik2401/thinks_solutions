import { Sora } from 'next/font/google';
import './globals.css';

const font = Sora({ subsets: ['latin'], display: 'swap' });

export const metadata = {
  title: 'Thinks Solutions — Trading logic you can see',
  description: 'Thinks Solutions builds trading dashboards, strategy automation, backtesting tools and risk controls.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={font.className}>{children}</body>
    </html>
  );
}
