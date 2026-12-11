import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

type Enquiry = {
  name: string;
  company: string | null;
  email: string;
  phone: string;
  service: string | null;
  message: string | null;
};

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

function getText(value: unknown, maxLength: number): string {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : '';
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    };
    return entities[character];
  });
}

function formatEmail(enquiry: Enquiry) {
  const fields: [string, string][] = [
    ['Name', enquiry.name],
    ['Company', enquiry.company || 'Not provided'],
    ['Email', enquiry.email],
    ['Phone', enquiry.phone],
    ['Service', enquiry.service || 'Not specified'],
    ['Message', enquiry.message || 'Not provided'],
  ];

  const text = fields.map(([label, value]) => `${label}: ${value}`).join('\n\n');
  const html = fields
    .map(([label, value]) => (
      `<p><strong>${escapeHtml(label)}:</strong><br>${escapeHtml(value).replace(/\n/g, '<br>')}</p>`
    ))
    .join('');

  return { text, html };
}

Deno.serve(async (request: Request) => {
  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }
  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  let payload: Record<string, unknown>;
  try {
    const body: unknown = await request.json();
    if (typeof body !== 'object' || body === null || Array.isArray(body)) {
      return jsonResponse({ error: 'Invalid enquiry details' }, 400);
    }
    payload = body as Record<string, unknown>;
  } catch {
    return jsonResponse({ error: 'Invalid JSON body' }, 400);
  }

  if (getText(payload.website, 200)) {
    return jsonResponse({ saved: true, emailSent: true });
  }

  const enquiry: Enquiry = {
    name: getText(payload.name, 120),
    company: getText(payload.company, 200) || null,
    email: getText(payload.email, 254).toLowerCase(),
    phone: getText(payload.phone, 32),
    service: getText(payload.service, 200) || null,
    message: getText(payload.message, 5000) || null,
  };
  const digits = enquiry.phone.replace(/\D/g, '');

  if (
    !enquiry.name ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(enquiry.email) ||
    !/^[\d\s+()-]+$/.test(enquiry.phone) ||
    digits.length < 8 ||
    digits.length > 15
  ) {
    return jsonResponse({ error: 'Please provide a valid name, email and phone number' }, 400);
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!supabaseUrl || !serviceRoleKey) {
    console.error('Enquiry storage is not configured');
    return jsonResponse({ error: 'Enquiry storage is not configured' }, 500);
  }

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { error: insertError } = await admin.from('quote_requests').insert(enquiry);
  if (insertError) {
    console.error('Failed to store enquiry:', insertError.message);
    return jsonResponse({ error: 'Could not save your enquiry. Please try again.' }, 500);
  }

  const resendApiKey = Deno.env.get('RESEND_API_KEY');
  const from = Deno.env.get('RESEND_FROM_EMAIL');
  const to = Deno.env.get('ENQUIRY_NOTIFICATION_EMAIL') || 'rpahade376@gmail.com';
  if (!resendApiKey || !from) {
    console.error('Enquiry saved, but email notification is not configured');
    return jsonResponse({ saved: true, emailSent: false });
  }

  const emailContent = formatEmail(enquiry);
  try {
    const emailResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: enquiry.email,
        subject: `New website enquiry from ${enquiry.name}`,
        text: emailContent.text,
        html: emailContent.html,
      }),
    });

    if (!emailResponse.ok) {
      console.error('Enquiry saved, but email provider returned status', emailResponse.status);
      return jsonResponse({ saved: true, emailSent: false });
    }
  } catch (error) {
    console.error(
      'Enquiry saved, but email delivery failed:',
      error instanceof Error ? error.message : 'Unexpected email provider error',
    );
    return jsonResponse({ saved: true, emailSent: false });
  }

  return jsonResponse({ saved: true, emailSent: true });
});
