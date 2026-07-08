import Link from 'next/link';

export default function HomePage() {
  return (
    <main>
      <h1>Plataforma de investigación UX</h1>
      <p>
        <Link href="/studies/new">Crear un nuevo estudio</Link>
      </p>
    </main>
  );
}
