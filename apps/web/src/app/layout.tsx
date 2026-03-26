import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Sirius — KYC · KYE · KYS Platform',
  description: 'Plataforma Corporativa de Verificação e Compliance',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
