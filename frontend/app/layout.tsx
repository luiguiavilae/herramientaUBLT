export const metadata = {
  title: 'Plataforma de investigación UX — BCP',
  description: 'Testing de prototipos, entrevistas con IA e insights de investigación de usuarios',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
