import './globals.css';

export const metadata = {
  title: 'SnapCart | From Photo to Basket',
  description: 'Turn a grocery photo into an AI-powered shopping basket.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}