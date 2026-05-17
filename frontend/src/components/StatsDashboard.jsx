export default function StatsDashboard({ stats }) {
  if (!stats) return null;

  const cards = [
    { label: 'Total Leads', value: stats.total ?? 0, cls: '' },
    { label: 'Interested', value: stats.interested ?? 0, cls: 'blue' },
    { label: 'Converted', value: stats.converted ?? 0, cls: 'green' },
    { label: 'Not Interested', value: stats.not_interested ?? 0, cls: 'red' },
    { label: 'Via Call', value: stats.from_call ?? 0, cls: 'yellow' },
    { label: 'Via WhatsApp', value: stats.from_whatsapp ?? 0, cls: 'green' },
    { label: 'Field', value: stats.from_field ?? 0, cls: 'yellow' },
  ];

  return (
    <div>
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 13, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 14 }}>
        Dashboard
      </h2>
      <div className="stats-grid">
        {cards.map((c) => (
          <div key={c.label} className={`stat-card ${c.cls}`}>
            <div className="stat-label">{c.label}</div>
            <div className="stat-value">{c.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
