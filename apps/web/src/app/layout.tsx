import '@/styles/globals.css';
import type { Metadata } from 'next';
import { ContestTimer } from '@/components/ContestTimer';

export const metadata: Metadata = {
  title: 'TSG CTF Visualizer',
  description: 'Live CTF competition status visualizer for TSG CTF',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        {children}
        <ContestTimer />
      </body>
    </html>
  );
}
