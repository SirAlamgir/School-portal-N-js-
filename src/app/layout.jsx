import './globals.css';
import Providers from './providers';

export const metadata = {
  title: 'School Result Manager',
  description: 'Teachers, classes, marks and result cards in one place.',
  icons: { icon: '/favicon.svg', apple: '/icons/icon-192.png' },
  manifest: '/manifest.webmanifest',
  appleWebApp: { capable: true, title: 'ResultPro', statusBarStyle: 'black-translucent' },
  formatDetection: { telephone: false }
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
  themeColor: '#4433ca'
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700;12..96,800&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body>
        <div id="root"><Providers>{children}</Providers></div>
      </body>
    </html>
  );
}
