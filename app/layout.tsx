import "./globals.css";
export const metadata = { title: "AnimeVision - Catalogo e Trailer Ufficiali" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it">
      <body className="bg-[#07080c] text-gray-100 antialiased">{children}</body>
    </html>
  );
}
