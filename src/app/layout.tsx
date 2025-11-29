import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { AppProviders } from '@/providers/app-providers';
import { SidebarNav } from '@/components/sidebar-nav';

export const metadata: Metadata = {
  title: 'HerShieldHub',
  description: 'A sanctuary for safety and support.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Alegreya:wght@400;500;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased">
        <AppProviders>
          <div className="relative flex min-h-screen">
            <SidebarNav />
            <main className="flex-1 md:ml-64">
              <div className="p-4 md:p-8">{children}</div>
            </main>
          </div>
          <Toaster />
        </AppProviders>
      </body>
    </html>
  );
}
