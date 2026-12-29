export const metadata = {
  title: 'AnimeVision - Catalogo e Trailer Ufficiali',
  description: 'Scopri trame, voti e trailer ufficiali dei migliori anime.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it">
      <head>
        <script src="https://tailwindcss.com"></script>
      </head>
      <body className="bg-[#0a0c10] text-gray-100 antialiased">{children}</body>
    </html>
  );
}
