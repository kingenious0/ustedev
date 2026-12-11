export function EmptyState({ title, body }: { title: string; body?: string }) {
  return (
    <div className="mx-auto max-w-[400px] text-center py-2xl px-lg">
      <h1 className="font-headline text-headline-lg text-text-primary">{title}</h1>
      {body && <p className="font-body text-body-md text-text-body mt-sm">{body}</p>}
    </div>
  );
}
