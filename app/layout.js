import { Poppins } from 'next/font/google';
import './globals.css';

const font = Poppins({ subsets: ['latin'], weight: ['400', '500', '600', '800'], display: 'swap' });

export const metadata = {
  title: 'Thinks Solutions — AI that starts with an idea',
  description: 'Thinks Solutions builds AI agents, copilots and software that turn ideas into working products.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={font.className}>{children}</body>
    </html>
  );
}
