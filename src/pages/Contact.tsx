import { useState, type FormEvent } from 'react';
import { Phone, Mail, MapPin, Clock, Send, CheckCircle2, AlertCircle, Loader2, MessageCircle, Navigation } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { PageHeader } from '@/components/PageHeader';
import { Reveal } from '@/components/Reveal';
import { BUSINESS, SERVICES, IMAGES } from '@/lib/data';
import { getSubmissionErrorMessage, validateEnquiryForm, type EnquiryErrors, type EnquiryField, type EnquiryForm } from '@/lib/quoteForm';
import { submitEnquiry } from '@/lib/submitEnquiry';

export function Contact() {
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'email-error' | 'error'>('idle');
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

  const validate = () => {
    const validationErrors = validateEnquiryForm(form);
    setErrors(validationErrors);
    const firstInvalidField = Object.keys(validationErrors)[0];
    if (firstInvalidField) {
      document.getElementById(`contact-${firstInvalidField}`)?.focus();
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
      console.error('Contact enquiry submission failed:', getSubmissionErrorMessage(error));
      setStatus('error');
    }
  };

  const update = (field: EnquiryField, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const mapsUrl = BUSINESS.mapsPlaceUrl;
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(BUSINESS.mapsQuery)}`;
  const mapEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(BUSINESS.mapsQuery)}&z=18&output=embed`;

  return (
    <>
      <SEO
        title="Contact Us | Kiran Plastic Moulding, Pune"
        description="Contact Kiran Plastic Moulding in Pune. Call +91 8830016018, email rpahade376@gmail.com, or visit us at Kirkatwadi Phata, Haveli, Pune – 411024. Request a quote online."
        path="/contact"
      />
      <PageHeader
        title="Get in Touch"
        subtitle="Have a project in mind? Call us, send an email, or fill out the form below — we'll get back to you within 1–2 business days."
        breadcrumb="Contact"
        image={IMAGES.localWorkshop}
      />

      <section className="section-py bg-white">
        <div className="container-px mx-auto max-w-7xl">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16">
            {/* Contact Info */}
            <Reveal className="min-w-0">
              <div>
                <h2 className="font-display font-bold text-navy-900 text-2xl lg:text-3xl mb-6">
                  Contact Information
                </h2>
                <p className="text-navy-600 leading-relaxed mb-8">
                  Reach out through any of the channels below, or visit our facility in Pune.
                  We're available Monday to Saturday to discuss your requirements.
                </p>

                <div className="space-y-4">
                  {[
                    {
                      icon: Phone,
                      label: 'Phone',
                      value: BUSINESS.phone,
                      href: `tel:${BUSINESS.phoneRaw}`,
                      action: 'Call now',
                    },
                    {
                      icon: Mail,
                      label: 'Email',
                      value: BUSINESS.email,
                      href: `mailto:${BUSINESS.email}`,
                      action: 'Send email',
                    },
                    {
                      icon: MessageCircle,
                      label: 'WhatsApp',
                      value: BUSINESS.phone,
                      href: `https://wa.me/${BUSINESS.whatsapp}?text=Hello%2C%20I%20would%20like%20to%20enquire%20about%20your%20services.`,
                      action: 'Chat on WhatsApp',
                    },
                  ].map((item) => (
                    <a
                      key={item.label}
                      href={item.href}
                      target={item.label === 'WhatsApp' ? '_blank' : undefined}
                      rel={item.label === 'WhatsApp' ? 'noopener noreferrer' : undefined}
                      className="flex items-center gap-4 p-5 rounded-xl bg-navy-50 hover:bg-white border border-transparent hover:border-navy-100 hover:shadow-md transition-all group"
                    >
                      <div className="w-12 h-12 rounded-xl gradient-orange flex items-center justify-center shrink-0">
                        <item.icon className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-navy-500 font-medium uppercase tracking-wide">{item.label}</p>
                        <p className="text-navy-900 font-semibold truncate group-hover:text-orange-500 transition-colors">{item.value}</p>
                      </div>
                      <span className="text-sm font-medium text-orange-500 opacity-0 group-hover:opacity-100 transition-opacity hidden sm:block">
                        {item.action}
                      </span>
                    </a>
                  ))}
                </div>

                {/* Address Card */}
                <div className="mt-4 p-5 rounded-xl bg-navy-50 border border-navy-100">
                  <div className="flex items-start gap-4 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-navy-900 flex items-center justify-center shrink-0">
                      <MapPin className="w-6 h-6 text-orange-400" />
                    </div>
                    <div>
                      <p className="text-xs text-navy-500 font-medium uppercase tracking-wide mb-1">Address</p>
                      <p className="text-navy-900 font-medium leading-relaxed">{BUSINESS.address.full}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-navy-900 flex items-center justify-center shrink-0">
                      <Clock className="w-6 h-6 text-orange-400" />
                    </div>
                    <div>
                      <p className="text-xs text-navy-500 font-medium uppercase tracking-wide mb-1">Working Hours</p>
                      <p className="text-navy-900 font-medium">Monday – Saturday</p>
                      <p className="text-navy-600 text-sm">9:00 AM – 6:30 PM</p>
                    </div>
                  </div>
                  <a
                    href={directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-navy-900 text-white text-sm font-semibold hover:bg-navy-800 transition-colors"
                  >
                    <Navigation className="w-4 h-4" />
                    Get Directions
                  </a>
                </div>
              </div>
            </Reveal>

            {/* Contact Form */}
            <Reveal delay={100} className="min-w-0">
              <div className="bg-white rounded-2xl shadow-xl shadow-navy-900/10 border border-navy-100 p-6 lg:p-8">
                <h2 className="font-display font-bold text-navy-900 text-2xl mb-2">
                  Send Us a Message
                </h2>
                <p className="text-navy-600 text-sm mb-6">
                  Fill in the form below and we'll get back to you shortly.
                </p>

                {status === 'success' || status === 'email-error' ? (
                  <div role="status" className="text-center py-10 animate-fade-in-up">
                    <div className={`w-16 h-16 mx-auto rounded-full flex items-center justify-center mb-4 ${status === 'success' ? 'bg-green-100' : 'bg-amber-100'}`}>
                      {status === 'success'
                        ? <CheckCircle2 className="w-9 h-9 text-green-600" />
                        : <AlertCircle className="w-9 h-9 text-amber-600" />}
                    </div>
                    <h3 className="font-display font-bold text-navy-900 text-lg mb-2">
                      {status === 'success' ? 'Thank you for your enquiry!' : 'Your enquiry was saved'}
                    </h3>
                    <p className="text-navy-600 text-sm mb-6 max-w-sm mx-auto">
                      {status === 'success'
                        ? "We've received your message and will contact you within 1–2 business days."
                        : "Your details are safely stored, but our email notification could not be sent. Please call us if your enquiry is urgent."}
                      {' '}For urgent matters, call{' '}
                      <a href={`tel:${BUSINESS.phoneRaw}`} className="font-semibold underline">{BUSINESS.phone}</a>.
                    </p>
                    <button
                      onClick={() => setStatus('idle')}
                      className="px-6 py-2.5 rounded-lg gradient-orange text-white font-semibold hover:shadow-lg transition-all"
                    >
                      Send Another Message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4" noValidate aria-busy={status === 'submitting'}>
                    <div className="absolute -left-[10000px]" aria-hidden="true">
                      <label htmlFor="contact-website">Leave this field empty</label>
                      <input
                        id="contact-website"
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
                      <FormField
                        id="contact-name"
                        label="Name *"
                        value={form.name}
                        onChange={(v) => update('name', v)}
                        error={errors.name}
                        placeholder="Your full name"
                        autoComplete="name"
                        required
                      />
                      <FormField
                        id="contact-company"
                        label="Company"
                        value={form.company}
                        onChange={(v) => update('company', v)}
                        error={errors.company}
                        placeholder="Company name"
                        autoComplete="organization"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <FormField
                        id="contact-email"
                        label="Email *"
                        type="email"
                        value={form.email}
                        onChange={(v) => update('email', v)}
                        error={errors.email}
                        placeholder="you@example.com"
                        autoComplete="email"
                        required
                      />
                      <FormField
                        id="contact-phone"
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
                      <label htmlFor="contact-service" className="block text-sm font-medium text-navy-700 mb-1.5">
                        Service of Interest
                      </label>
                      <select
                        id="contact-service"
                        value={form.service}
                        onChange={(e) => update('service', e.target.value)}
                        className="w-full px-4 py-2.5 rounded-lg border border-navy-200 text-navy-800 focus:border-orange-400 focus:ring-2 focus:ring-orange-200 outline-none transition-all bg-white"
                      >
                        <option value="">Select a service (optional)</option>
                        {SERVICES.map((s) => (
                          <option key={s.slug} value={s.title}>{s.title}</option>
                        ))}
                        <option value="General Enquiry">General Enquiry</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="contact-message" className="block text-sm font-medium text-navy-700 mb-1.5">
                        Message
                      </label>
                      <textarea
                        id="contact-message"
                        value={form.message}
                        onChange={(e) => update('message', e.target.value)}
                        rows={4}
                        placeholder="Describe your requirements, quantity, material, timeline, etc."
                        className="w-full px-4 py-2.5 rounded-lg border border-navy-200 text-navy-800 focus:border-orange-400 focus:ring-2 focus:ring-orange-200 outline-none transition-all resize-none"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={status === 'submitting'}
                      className="w-full flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg gradient-orange text-white font-semibold shadow-md hover:shadow-lg transition-all disabled:opacity-60 disabled:cursor-not-allowed"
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
            </Reveal>
          </div>
        </div>
      </section>

      {/* Map */}
      <section className="bg-navy-50 pb-16 lg:pb-24">
        <div className="container-px mx-auto max-w-7xl">
          <Reveal>
            <div className="rounded-2xl overflow-hidden shadow-lg border border-navy-100">
              <div className="bg-white px-6 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div>
                  <h2 className="font-display font-bold text-navy-900 text-lg">Find Us on the Map</h2>
                  <p className="text-navy-600 text-sm">{BUSINESS.address.full}</p>
                </div>
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg gradient-orange text-white text-sm font-semibold hover:shadow-md transition-all whitespace-nowrap"
                >
                  <MapPin className="w-4 h-4" />
                  Open in Google Maps
                </a>
              </div>
              <iframe
                src={mapEmbedUrl}
                title="Map showing Kiran Plastic Moulding location in Pune"
                className="w-full h-[400px] border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}

type FormFieldProps = {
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

function FormField({ id, label, value, onChange, error, placeholder, type = 'text', autoComplete, required = false }: FormFieldProps) {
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
