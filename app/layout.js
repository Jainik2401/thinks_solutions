import { Space_Grotesk } from 'next/font/google';
import './globals.css';

const font = Space_Grotesk({ subsets: ['latin'], display: 'swap' });

export const metadata = {
  title: 'Thinks Solutions — Ideas, brought to life',
  description: 'Thinks Solutions designs and builds websites, mobile apps, cloud platforms and AI tools.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={font.className}>{children}</body>
    </html>
  );
}
