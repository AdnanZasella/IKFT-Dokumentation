/** Platshållare för en sida som byggs i en egen issue. Visas inom `AppShell`, som har sidans `<main>`. */
export function Placeholder({ title }: { title: string }) {
  return (
    <div className="flex flex-col gap-3">
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="text-muted">Sidan är inte byggd än.</p>
    </div>
  );
}
