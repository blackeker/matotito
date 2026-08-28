import './globals.css';

export const metadata = {
  title: 'Matematik Macerası 🚀',
  description: 'Çocuklar için eğlenceli ve ödüllü matematik öğrenme platformu!',
};

export default function RootLayout({ children }) {
  return (
    <html lang="tr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@400;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-fredoka bg-gradient-to-br from-indigo-100 via-purple-50 to-amber-50 min-h-screen text-slate-800 antialiased selection:bg-indigo-200">
        {children}
      </body>
    </html>
  );
}
