import { useState } from 'react';

const STATUSES = ['Interested', 'Not Interested', 'Converted'];
const SOURCES = ['All Sources', 'Call', 'WhatsApp', 'Field'];
const STATUS_FILTER = ['All Statuses', ...STATUSES];

function sourceClass(s) {
  if (s === 'Call') return 'badge-call';
  if (s === 'WhatsApp') return 'badge-whatsapp';
  return 'badge-field';
}

function statusClass(s) {
  if (s === 'Interested') return 'status-interested';
  if (s === 'Converted') return 'status-converted';
  return 'status-not-interested';
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
  });
}

export default function LeadsTable({ leads, loading, onStatusChange, onDelete }) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Statuses');
  const [sourceFilter, setSourceFilter] = useState('All Sources');
  const [deletingId, setDeletingId] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const filtered = leads.filter((l) => {
    const q = search.toLowerCase();
    const matchSearch = !q || l.name.toLowerCase().includes(q) || l.phone.includes(q);
    const matchStatus = statusFilter === 'All Statuses' || l.status === statusFilter;
    const matchSource = sourceFilter === 'All Sources' || l.source === sourceFilter;
    return matchSearch && matchStatus && matchSource;
  });

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this lead?')) return;
    setDeletingId(id);
    try { await onDelete(id); }
    finally { setDeletingId(null); }
  };

  const handleStatus = async (id, status) => {
    setUpdatingId(id);
    try { await onStatusChange(id, status); }
    finally { setUpdatingId(null); }
  };

  return (
    <div className="section">
      {/* Filter bar */}
      <div className="section-header">
        <span className="section-title">
          Leads <span className="count-badge">{filtered.length}</span>
        </span>
        <div className="filter-bar">
          <div className="search-wrap">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
            <input
              type="text"
              placeholder="Search name or phone…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select className="filter-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            {STATUS_FILTER.map((s) => <option key={s}>{s}</option>)}
          </select>
          <select className="filter-select" value={sourceFilter} onChange={(e) => setSourceFilter(e.target.value)}>
            {SOURCES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Name</th>
              <th>Phone</th>
              <th>Source</th>
              <th>Status</th>
              <th>Added</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr className="loading-row">
                <td colSpan={7}>
                  <span className="spinner" style={{ borderTopColor: 'var(--accent)' }} />
                  &nbsp; Loading leads…
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={7}>
                  <div className="empty-state">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                      <circle cx="9" cy="7" r="4"/>
                      <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>
                    </svg>
                    <h3>No leads found</h3>
                    <p>{search || statusFilter !== 'All Statuses' || sourceFilter !== 'All Sources'
                      ? 'Try adjusting your filters'
                      : 'Add your first lead using the form above'}</p>
                  </div>
                </td>
              </tr>
            ) : (
              filtered.map((lead, idx) => (
                <tr key={lead.id}>
                  <td style={{ color: 'var(--text-dim)', fontSize: 12 }}>{idx + 1}</td>
                  <td>
                    <div className="lead-name">{lead.name}</div>
                  </td>
                  <td>
                    <div className="lead-phone">{lead.phone}</div>
                  </td>
                  <td>
                    <span className={`badge ${sourceClass(lead.source)}`}>
                      {lead.source}
                    </span>
                  </td>
                  <td>
                    <select
                      className={`status-select ${statusClass(lead.status)}`}
                      value={lead.status}
                      onChange={(e) => handleStatus(lead.id, e.target.value)}
                      disabled={updatingId === lead.id}
                    >
                      {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                  <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>
                    {formatDate(lead.created_at)}
                  </td>
                  <td>
                    <div className="actions">
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDelete(lead.id)}
                        disabled={deletingId === lead.id}
                      >
                        {deletingId === lead.id ? <span className="spinner" style={{ width: 12, height: 12, borderTopColor: 'var(--accent)' }} /> : 'Delete'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
