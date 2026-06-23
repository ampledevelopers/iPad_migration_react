import { Link } from 'react-router-dom';
import { useState } from 'react';
import { sendCustomerOtp, verifyCustomerOtp } from '../api/otp';
import { generateToken } from '../api/token';
import { FormField } from '../components/FormField';
import { StepIndicator } from '../components/StepIndicator';
import { useAppContext } from '../context/AppContext';
import type { CustomerFormData } from '../types';

const STEPS = ['Customer Details', 'Verify OTP', 'Generate Token'];

function validateForm(form: CustomerFormData): string | null {
  const required: (keyof CustomerFormData)[] = [
    'phone',
    'location_code',
    'token_type',
    'customer_id',
    'first_name',
    'last_name',
    'email',
    'reservation_id',
  ];

  for (const field of required) {
    if (!form[field].trim()) {
      return `${field.replace('_', ' ')} is required.`;
    }
  }

  return null;
}

export function CustomerFlowPage() {
  const {
    formData,
    updateFormField,
    expectedOtp,
    setExpectedOtp,
    setTokenResult,
    session,
  } = useAppContext();

  const [step, setStep] = useState(1);
  const [enteredOtp, setEnteredOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function handleSendOtp(event: React.FormEvent) {
    event.preventDefault();
    setError('');
    setMessage('');

    const validationError = validateForm(formData);
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    try {
      const result = await sendCustomerOtp(
        formData.phone,
        formData.location_code || session?.branchCode || '',
        formData.email,
      );

      if (!result.success || !result.otp) {
        setError(result.message);
        return;
      }

      setExpectedOtp(result.otp);
      setMessage('OTP sent to customer phone.');
      setStep(2);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send OTP.');
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyAndGenerateToken(event: React.FormEvent) {
    event.preventDefault();
    setError('');
    setMessage('');

    if (!verifyCustomerOtp(enteredOtp, expectedOtp)) {
      setError('Invalid OTP. Please try again or resend.');
      return;
    }

    setLoading(true);
    try {
      const locationCode = formData.location_code || session?.branchCode || '';
      const payload = { ...formData, location_code: locationCode };
      const result = await generateToken(payload);

      if (!result.success || !result.result) {
        setError(result.message);
        return;
      }

      setTokenResult(result.result);
      setMessage(`Token #${result.result.token} created. Ticket ID: ${result.result.ticketId}`);
      setStep(3);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Token generation failed.');
    } finally {
      setLoading(false);
    }
  }

  async function handleResendOtp() {
    setLoading(true);
    setError('');
    try {
      const result = await sendCustomerOtp(
        formData.phone,
        formData.location_code || session?.branchCode || '',
        formData.email,
      );
      if (!result.success || !result.otp) {
        setError(result.message);
        return;
      }
      setExpectedOtp(result.otp);
      setMessage('OTP resent.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to resend OTP.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="card">
      <header className="card-header">
        <h1>Customer Token Flow</h1>
        <p>Enter customer details, verify OTP, and generate a service or delivery token.</p>
      </header>

      <StepIndicator steps={STEPS} currentStep={step} />

      {step === 1 ? (
        <form className="form-grid" onSubmit={handleSendOtp}>
          <FormField
            label="Phone"
            name="phone"
            value={formData.phone}
            onChange={(value) => updateFormField('phone', value)}
            placeholder="Customer phone number"
            required
          />
          <FormField
            label="Location Code"
            name="location_code"
            value={formData.location_code || session?.branchCode || ''}
            onChange={(value) => updateFormField('location_code', value)}
            placeholder="Branch code (e.g. IUB)"
            required
          />
          <FormField
            label="Token Type"
            name="token_type"
            value={formData.token_type}
            onChange={(value) => updateFormField('token_type', value)}
            options={[
              { value: '1', label: 'Service (1)' },
              { value: '2', label: 'Delivery (2)' },
            ]}
            required
          />
          <FormField
            label="Customer ID"
            name="customer_id"
            value={formData.customer_id}
            onChange={(value) => updateFormField('customer_id', value)}
            required
          />
          <FormField
            label="First Name"
            name="first_name"
            value={formData.first_name}
            onChange={(value) => updateFormField('first_name', value)}
            required
          />
          <FormField
            label="Last Name"
            name="last_name"
            value={formData.last_name}
            onChange={(value) => updateFormField('last_name', value)}
            required
          />
          <FormField
            label="Email"
            name="email"
            type="email"
            value={formData.email}
            onChange={(value) => updateFormField('email', value)}
            required
          />
          <FormField
            label="Warranty Status"
            name="warranty_status"
            value={formData.warranty_status}
            onChange={(value) => updateFormField('warranty_status', value)}
            placeholder="Optional"
          />
          <FormField
            label="Reservation ID"
            name="reservation_id"
            value={formData.reservation_id}
            onChange={(value) => updateFormField('reservation_id', value)}
            required
          />

          {error ? <p className="alert alert-error">{error}</p> : null}

          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? 'Sending OTP…' : 'Send OTP'}
          </button>
        </form>
      ) : null}

      {step === 2 ? (
        <form className="form-grid narrow" onSubmit={handleVerifyAndGenerateToken}>
          <p className="hint">Enter the OTP sent to {formData.phone}.</p>
          <FormField
            label="OTP"
            name="otp"
            value={enteredOtp}
            onChange={setEnteredOtp}
            placeholder="6-digit OTP"
            required
          />

          {error ? <p className="alert alert-error">{error}</p> : null}
          {message ? <p className="alert alert-success">{message}</p> : null}

          <div className="button-row">
            <button className="btn btn-secondary" type="button" onClick={() => setStep(1)}>
              Back
            </button>
            <button className="btn btn-secondary" type="button" onClick={handleResendOtp} disabled={loading}>
              Resend OTP
            </button>
            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? 'Generating token…' : 'Verify & Generate Token'}
            </button>
          </div>
        </form>
      ) : null}

      {step === 3 ? (
        <div className="success-panel">
          {message ? <p className="alert alert-success">{message}</p> : null}
          <p>You can now upload up to 10 images for this ticket.</p>
          <Link className="btn btn-primary" to="/images">
            Go to Image Upload
          </Link>
        </div>
      ) : null}
    </section>
  );
}
