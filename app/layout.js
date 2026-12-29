import './globals.css';

export const metadata = {
  title: 'Thinks Solutions — Think bright.',
  description: 'Thinks Solutions designs and builds software and AI around one good idea.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
