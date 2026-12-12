import './globals.css';

export const metadata = {
  title: 'SnapCart',
  description: 'Scan your receipt, we match the items.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}