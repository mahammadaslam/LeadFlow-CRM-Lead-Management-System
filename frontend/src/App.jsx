import { useState, useEffect, useCallback } from 'react';
import { leadsAPI } from './api';
import AddLeadForm from './components/AddLeadForm';
import LeadsTable from './components/LeadsTable';
import StatsDashboard from './components/StatsDashboard';
import { useToast, ToastContainer } from './components/Toast';

export default function App() {
  const [leads, setLeads] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const { toasts, show } = useToast();

  const fetchData = useCallback(async () => {
    try {
      const [leadsRes, statsRes] = await Promise.all([
        leadsAPI.getAll(),
        leadsAPI.getStats(),
      ]);
      setLeads(leadsRes.data.data);
      setStats(statsRes.data.data);
    } catch (err) {
      show(err.message || 'Failed to load leads', 'error');
    } finally {
      setLoading(false);
    }
  }, [show]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleAdd = async (fields) => {
    try {
      const res = await leadsAPI.create(fields);
      const newLead = res.data.data;
      setLeads((prev) => [newLead, ...prev]);
      setStats((prev) =>
        prev
          ? {
              ...prev,
              total: prev.total + 1,
              interested: prev.interested + 1,
              [`from_${fields.source.toLowerCase()}`]:
                (prev[`from_${fields.source.toLowerCase()}`] || 0) + 1,
            }
          : prev
      );
      show(`Lead "${newLead.name}" added successfully`);
    } catch (err) {
      show(err.message || 'Failed to add lead', 'error');
      throw err;
    }
  };

  const handleStatusChange = async (id, status) => {
    const prev = leads.find((l) => l.id === id);
    if (!prev || prev.status === status) return;
    try {
      const res = await leadsAPI.updateStatus(id, status);
      const updated = res.data.data;
      setLeads((list) => list.map((l) => (l.id === id ? updated : l)));

      // Update stats
      setStats((s) => {
        if (!s) return s;
        const key = (st) =>
          st === 'Interested' ? 'interested' : st === 'Converted' ? 'converted' : 'not_interested';
        return {
          ...s,
          [key(prev.status)]: Math.max(0, s[key(prev.status)] - 1),
          [key(status)]: s[key(status)] + 1,
        };
      });

      show(`Status updated to "${status}"`);
    } catch (err) {
      show(err.message || 'Failed to update status', 'error');
    }
  };

  const handleDelete = async (id) => {
    const lead = leads.find((l) => l.id === id);
    try {
      await leadsAPI.delete(id);
      setLeads((prev) => prev.filter((l) => l.id !== id));

      if (lead && stats) {
        const key = (st) =>
          st === 'Interested' ? 'interested' : st === 'Converted' ? 'converted' : 'not_interested';
        setStats((s) => ({
          ...s,
          total: Math.max(0, s.total - 1),
          [key(lead.status)]: Math.max(0, s[key(lead.status)] - 1),
          [`from_${lead.source.toLowerCase()}`]: Math.max(0, s[`from_${lead.source.toLowerCase()}`] - 1),
        }));
      }

      show(`Lead deleted`);
    } catch (err) {
      show(err.message || 'Failed to delete lead', 'error');
    }
  };

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="logo">
          <div className="logo-mark">L</div>
          <div className="logo-text">Lead<span>Flow</span></div>
        </div>
        <div className="header-sub">Mini CRM · Lead Management System</div>
      </header>

      {/* Main content */}
      <main className="main">
        <StatsDashboard stats={stats} />
        <AddLeadForm onAdd={handleAdd} />
        <LeadsTable
          leads={leads}
          loading={loading}
          onStatusChange={handleStatusChange}
          onDelete={handleDelete}
        />
      </main>

      <ToastContainer toasts={toasts} />
    </div>
  );
}
