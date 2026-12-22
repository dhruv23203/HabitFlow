type StatusPageProps = { title: string; message: string; children: React.ReactNode };

export function StatusPage({ title, message, children }: StatusPageProps) {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
      <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">{message}</p>
      <div className="mt-6">{children}</div>
    </div>
  );
}
