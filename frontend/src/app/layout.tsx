import type { Metadata } from 'next';
import CssBaseline from '@mui/material/CssBaseline';

export const metadata: Metadata = {
  title: 'Quitanda | Feira da Semana',
  description: 'Do campo para a sua mesa, sem fila.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body style={{ backgroundColor: '#F9F7F1', margin: 0, color: '#1C241E' }}>
        <CssBaseline />
        {children}
      </body>
    </html>
  );
}