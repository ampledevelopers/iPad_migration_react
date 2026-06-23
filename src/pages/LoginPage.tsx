import { useState } from 'react';
import { startEmployeeLogin, verifyEmployeeOtp } from '../api/auth';
import { useAppContext } from '../context/AppContext';
import { FormField } from '../components/FormField';

export function LoginPage() {
  const { setSession } = useAppContext();
  const [empId, setEmpId] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function handleStartLogin(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const result = await startEmployeeLogin(empId, password);
      if (!result.success) {
        setError(result.message);
        return;
      }
      setOtpSent(true);
      setMessage(result.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login request failed.');
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const result = await verifyEmployeeOtp(empId, password, otp);
      if (!result.success || !result.session) {
        setError(result.message);
        return;
      }
      setSession(result.session);
      setMessage('Signed in successfully.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'OTP verification failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="card">
      <header className="card-header">
        <h1>Employee Sign In</h1>
        <p>Sign in with your employee ID to access token and image upload features.</p>
      </header>

      <form className="form-grid" onSubmit={otpSent ? handleVerifyOtp : handleStartLogin}>
        <FormField
          label="Employee ID"
          name="emp_id"
          value={empId}
          onChange={setEmpId}
          placeholder="Enter employee ID"
          required
        />
        <FormField
          label="Password"
          name="password"
          type="password"
          value={password}
          onChange={setPassword}
          placeholder="Enter password"
          required
        />

        {otpSent ? (
          <FormField
            label="OTP"
            name="otp"
            value={otp}
            onChange={setOtp}
            placeholder="Enter OTP from SMS"
            required
          />
        ) : null}

        {error ? <p className="alert alert-error">{error}</p> : null}
        {message ? <p className="alert alert-success">{message}</p> : null}

        <button className="btn btn-primary" type="submit" disabled={loading}>
          {loading ? 'Please wait…' : otpSent ? 'Verify OTP' : 'Send OTP'}
        </button>
      </form>
    </section>
  );
}
