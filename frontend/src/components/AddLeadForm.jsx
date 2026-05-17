import { useState } from 'react';

const INITIAL = { name: '', phone: '', source: '' };
const SOURCES = ['Call', 'WhatsApp', 'Field'];

function validate(fields) {
  const errors = {};
  if (!fields.name.trim()) errors.name = 'Name is required';
  if (!fields.phone.trim()) {
    errors.phone = 'Phone is required';
  } else if (!/^\d{10}$/.test(fields.phone)) {
  errors.phone = 'Phone number must be exactly 10 digits';
}
  if (!fields.source) errors.source = 'Select a source';
  return errors;
}

export default function AddLeadForm({ onAdd }) {
  const [fields, setFields] = useState(INITIAL);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const set = (key) => (e) => {
    setFields((prev) => ({ ...prev, [key]: e.target.value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: '' }));
  };

  const handleSubmit = async () => {
    const errs = validate(fields);
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    try {
      await onAdd(fields);
      setFields(INITIAL);
      setErrors({});
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="section">
      <div className="section-header">
        <span className="section-title">Add New Lead</span>
      </div>
      <div className="section-body">
        <div className="form-grid">
          {/* Name */}
          <div className="field">
            <label>Name</label>
            <input
              type="text"
              placeholder="Full name"
              value={fields.name}
              onChange={set('name')}
              className={errors.name ? 'error' : ''}
              disabled={loading}
            />
            {errors.name && <span className="err-msg">{errors.name}</span>}
          </div>

          {/* Phone */}
          <div className="field">
            <label>Phone</label>
            <input
              type="tel"
              maxLength="10"
              placeholder="+91 9876543210"
              value={fields.phone}
              onChange={set('phone')}
              className={errors.phone ? 'error' : ''}
              disabled={loading}
            />
            {errors.phone && <span className="err-msg">{errors.phone}</span>}
          </div>

          {/* Source */}
          <div className="field">
            <label>Source</label>
            <select
              value={fields.source}
              onChange={set('source')}
              className={errors.source ? 'error' : ''}
              disabled={loading}
            >
              <option value="">Select source</option>
              {SOURCES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            {errors.source && <span className="err-msg">{errors.source}</span>}
          </div>

          {/* Submit */}
          <div className="field">
            <label style={{ visibility: 'hidden' }}>Action</label>
            <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
              {loading ? <span className="spinner" /> : '+ Add Lead'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
