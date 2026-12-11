export type EnquiryForm = {
  name: string;
  company: string;
  email: string;
  phone: string;
  service: string;
  message: string;
  website: string;
};

export type EnquiryField = keyof EnquiryForm;

export type EnquiryErrors = Partial<Record<EnquiryField, string>>;

export function validateEnquiryForm(form: EnquiryForm): EnquiryErrors {
  const errors: EnquiryErrors = {};
  const email = form.email.trim();
  const phone = form.phone.trim();
  const phoneDigits = phone.replace(/\D/g, '');

  if (!form.name.trim()) errors.name = 'Please enter your name';
  if (!email) {
    errors.email = 'Please enter your email';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Please enter a valid email address';
  }
  if (!phone) {
    errors.phone = 'Please enter your phone number';
  } else if (!/^[\d\s+()-]+$/.test(phone) || phoneDigits.length < 8 || phoneDigits.length > 15) {
    errors.phone = 'Please enter a valid phone number';
  }

  return errors;
}

export function getSubmissionErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (
    typeof error === 'object' &&
    error !== null &&
    'message' in error &&
    typeof error.message === 'string'
  ) {
    return error.message;
  }
  return 'Unexpected submission error';
}
