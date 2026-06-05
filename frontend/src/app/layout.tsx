import type { Metadata } from 'next';
import './globals.css';
import Providers from '../components/Providers';
import RealTimeNotifications from '../components/RealTimeNotifications';

export const metadata: Metadata = {
  title: 'Multi-Store Order Management System',
  description: 'Real-time multi-store order dashboard with data analytics and transactional archival processes.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <Providers>
          {children}
          <RealTimeNotifications />
        </Providers>
      </body>
    </html>
  );
}
