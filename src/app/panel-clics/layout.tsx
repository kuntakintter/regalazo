import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Panel Privado 24h · Clics Afiliado Amazon',
  description: 'Panel privado de seguimiento de ventana de 24 horas en tiempo real.',
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

export default function PanelClicsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
