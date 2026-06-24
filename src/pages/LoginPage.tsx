import { useState } from 'react';
import { useAppContext } from '../context/AppContext';

export function LoginPage() {
  const { setUser } = useAppContext();
  const [form, setForm] = useState({ name: '', email: '', phone: '', place: '' });

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setUser(form);
  }

  return (
    <section className="card login-card">
      <header className="card-header">
        <h1>Welcome</h1>
        <p>Enter your details to continue.</p>
      </header>

      <form className="form-grid narrow" onSubmit={handleSubmit}>
        {(['name', 'email', 'phone', 'place'] as const).map((field) => (
          <label className="field" key={field}>
            <span className="field-label">{field.charAt(0).toUpperCase() + field.slice(1)} *</span>
            <input
              name={field}
              type={field === 'email' ? 'email' : field === 'phone' ? 'tel' : 'text'}
              value={form[field]}
              onChange={handleChange}
              placeholder={`Enter your ${field}`}
              required
            />
          </label>
        ))}

        <button className="btn btn-primary" type="submit">
          Continue
        </button>
      </form>
    </section>
  );
}
