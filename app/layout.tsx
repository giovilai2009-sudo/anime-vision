export const metadata = {
  title: 'AnimeVision - Catalogo e Trailer Ufficiali',
  description: 'Scopri trame in italiano, voti e trailer ufficiali dei migliori anime.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const tw = ['https:', '', 'https://tailwindcss.com'].join('/');
  return (
    <html lang="it">
      <head>
        <script src={tw}></script>
      </head>
      <body className="bg-[#07080c] text-gray-100 antialiased">{children}</body>
    </html>
  );
}
