import { supabase } from '@/lib/supabase';
import type { EnquiryForm } from '@/lib/quoteForm';

type SubmissionResult = {
  saved: true;
  emailSent: boolean;
};

function isSubmissionResult(value: unknown): value is SubmissionResult {
  return (
    typeof value === 'object' &&
    value !== null &&
    'saved' in value &&
    value.saved === true &&
    'emailSent' in value &&
    typeof value.emailSent === 'boolean'
  );
}

export async function submitEnquiry(form: EnquiryForm): Promise<SubmissionResult> {
  const { data, error } = await supabase.functions.invoke('submit-enquiry', {
    body: form,
  });
  if (error) throw error;
  if (!isSubmissionResult(data)) {
    throw new Error('The enquiry service returned an unexpected response');
  }
  return data;
}
