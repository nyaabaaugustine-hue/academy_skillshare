/** Run a query; on failure (for example a table that is not migrated yet) log it and use a fallback. */
export async function safe(promise, fallback) {
  try {
    return await promise;
  } catch (error) {
    console.error("Console query failed:", error?.message ?? error);
    return fallback;
  }
}

export function PageHeader({ title, description, children }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
      </div>
      {children}
    </header>
  );
}
