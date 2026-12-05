export default function AccountLoading() {
  return (
    <section className="admin-panel" aria-busy="true" aria-live="polite">
      <h2>Loading your account</h2>
      <p className="admin-muted">Preparing profile and learning data…</p>
    </section>
  );
}
