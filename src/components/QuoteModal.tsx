import { useState, useEffect, useRef, type FormEvent } from 'react';
import { X, Send, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { SERVICES } from '@/lib/data';
import { getSubmissionErrorMessage, validateEnquiryForm, type EnquiryErrors, type EnquiryField, type EnquiryForm } from '@/lib/quoteForm';
import { submitEnquiry } from '@/lib/submitEnquiry';

type QuoteModalProps = {
  open: boolean;
  onClose: () => void;
  presetService?: string;
  presetProduct?: string;
};

type Status = 'idle' | 'submitting' | 'success' | 'email-error' | 'error';

export function QuoteModal({ open, onClose, presetService, presetProduct }: QuoteModalProps) {
  const [status, setStatus] = useState<Status>('idle');
  const [errors, setErrors] = useState<EnquiryErrors>({});
  const [form, setForm] = useState<EnquiryForm>({
    name: '',
    company: '',
    email: '',
    phone: '',
    service: '',
    message: '',
    website: '',
  });
  const previouslyFocused = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (open) {
      const serviceLabel = presetProduct
        ? `Enquiry about: ${presetProduct}`
        : presetService
        ? SERVICES.find((s) => s.slug === presetService)?.title || presetService
        : '';
      setForm((prev) => ({
        ...prev,
        service: serviceLabel,
        message: presetProduct ? `I would like more information about ${presetProduct}.` : prev.message,
      }));
      setStatus('idle');
      setErrors({});
      requestAnimationFrame(() => document.getElementById('quote-name')?.focus());
    }
  }, [open, presetService, presetProduct]);

  useEffect(() => {
    if (!open) return;
    previouslyFocused.current = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'Tab') {
        const dialog = document.getElementById('quote-dialog');
        const focusable = dialog?.querySelectorAll<HTMLElement>(
          'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled)',
        );
        if (!focusable?.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
      previouslyFocused.current?.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  const validate = () => {
    const validationErrors = validateEnquiryForm(form);
    setErrors(validationErrors);
    const firstInvalidField = Object.keys(validationErrors)[0];
    if (firstInvalidField) {
      document.getElementById(`quote-${firstInvalidField}`)?.focus();
    }
    return Object.keys(validationErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setStatus('submitting');
    try {
      const result = await submitEnquiry(form);
      setStatus(result.emailSent ? 'success' : 'email-error');
      setForm({ name: '', company: '', email: '', phone: '', service: '', message: '', website: '' });
    } catch (error) {
      console.error('Quote enquiry submission failed:', getSubmissionErrorMessage(error));
      setStatus('error');
    }
  };

  const update = (field: EnquiryField, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 animate-fade-in">
      <div
        className="absolute inset-0 bg-navy-950/70 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="quote-modal-title"
        id="quote-dialog"
        className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-2xl animate-scale-in"
      >
        {/* Header */}
        <div className="gradient-navy px-6 py-5 flex items-center justify-between rounded-t-2xl">
          <div>
            <h2 id="quote-modal-title" className="font-display font-bold text-white text-xl">Request a Quote</h2>
            <p className="text-navy-300 text-sm mt-1">
              Tell us about your requirements — we'll get back to you.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-navy-300 hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Close form"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-6">
          {status === 'success' || status === 'email-error' ? (
            <div role="status" className="text-center py-8 animate-fade-in-up">
              <div className={`w-16 h-16 mx-auto rounded-full flex items-center justify-center mb-4 ${status === 'success' ? 'bg-green-100' : 'bg-amber-100'}`}>
                {status === 'success'
                  ? <CheckCircle2 className="w-9 h-9 text-green-600" />
                  : <AlertCircle className="w-9 h-9 text-amber-600" />}
              </div>
              <h3 className="font-display font-bold text-navy-900 text-lg mb-2">
                {status === 'success' ? 'Thank you for your enquiry!' : 'Your enquiry was saved'}
              </h3>
              <p className="text-navy-600 text-sm mb-6">
                {status === 'success'
                  ? "We've received your request and will contact you within 1–2 business days."
                  : "Your details are safely stored, but our email notification could not be sent. Please call us if your enquiry is urgent."}
                {' '}For urgent matters, call <a href="tel:+918830016018" className="font-semibold underline">+91 8830016018</a>.
              </p>
              <button
                onClick={onClose}
                className="px-6 py-2.5 rounded-lg gradient-orange text-white font-semibold hover:shadow-lg transition-all"
              >
                Close
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate aria-busy={status === 'submitting'}>
              <div className="absolute -left-[10000px]" aria-hidden="true">
                <label htmlFor="quote-website">Leave this field empty</label>
                <input
                  id="quote-website"
                  name="website"
                  value={form.website}
                  onChange={(e) => update('website', e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                />
              </div>
              {status === 'error' && (
                <div role="alert" className="flex items-start gap-3 p-4 rounded-lg bg-red-50 border border-red-200 animate-fade-in">
                  <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                  <p className="text-sm text-red-700">
                    We couldn't send your enquiry, so it has not been received. Please try again or call us at{' '}
                    <a href="tel:+918830016018" className="font-semibold underline">+91 8830016018</a>.
                  </p>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field
                  id="quote-name"
                  label="Name *"
                  value={form.name}
                  onChange={(v) => update('name', v)}
                  error={errors.name}
                  placeholder="Your full name"
                  autoComplete="name"
                  required
                />
                <Field
                  id="quote-company"
                  label="Company"
                  value={form.company}
                  onChange={(v) => update('company', v)}
                  error={errors.company}
                  placeholder="Company name"
                  autoComplete="organization"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field
                  id="quote-email"
                  label="Email *"
                  type="email"
                  value={form.email}
                  onChange={(v) => update('email', v)}
                  error={errors.email}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                />
                <Field
                  id="quote-phone"
                  label="Phone *"
                  type="tel"
                  value={form.phone}
                  onChange={(v) => update('phone', v)}
                  error={errors.phone}
                  placeholder="+91 98765 43210"
                  autoComplete="tel"
                  required
                />
              </div>
              <div>
                <label htmlFor="quote-service" className="block text-sm font-medium text-navy-700 mb-1.5">
                  Service of Interest
                </label>
                <select
                  id="quote-service"
                  value={form.service}
                  onChange={(e) => update('service', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg border border-navy-200 text-navy-800 focus:border-orange-400 focus:ring-2 focus:ring-orange-200 outline-none transition-all bg-white"
                >
                  <option value="">Select a service (optional)</option>
                  {SERVICES.map((s) => (
                    <option key={s.slug} value={s.title}>
                      {s.title}
                    </option>
                  ))}
                  {form.service && !SERVICES.some((s) => s.title === form.service) && form.service !== 'General Enquiry' && (
                    <option value={form.service}>{form.service}</option>
                  )}
                  <option value="General Enquiry">General Enquiry</option>
                </select>
              </div>
              <div>
                <label htmlFor="quote-message" className="block text-sm font-medium text-navy-700 mb-1.5">
                  Message
                </label>
                <textarea
                  id="quote-message"
                  value={form.message}
                  onChange={(e) => update('message', e.target.value)}
                  rows={3}
                  placeholder="Describe your requirements, quantity, material, etc."
                  className="w-full px-4 py-2.5 rounded-lg border border-navy-200 text-navy-800 focus:border-orange-400 focus:ring-2 focus:ring-orange-200 outline-none transition-all resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={status === 'submitting'}
                className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-lg gradient-orange text-white font-semibold shadow-md hover:shadow-lg transition-all disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {status === 'submitting' ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Submit Enquiry
                  </>
                )}
              </button>
              <p className="text-xs text-navy-400 text-center">
                We respect your privacy. Your details are used only to respond to your enquiry.
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

type FieldProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  placeholder?: string;
  type?: string;
  autoComplete?: string;
  required?: boolean;
};

function Field({ id, label, value, onChange, error, placeholder, type = 'text', autoComplete, required = false }: FieldProps) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-navy-700 mb-1.5">{label}</label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`w-full px-4 py-2.5 rounded-lg border outline-none transition-all ${
          error
            ? 'border-red-400 focus:ring-2 focus:ring-red-200'
            : 'border-navy-200 focus:border-orange-400 focus:ring-2 focus:ring-orange-200'
        }`}
      />
      {error && <p id={`${id}-error`} className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
}
