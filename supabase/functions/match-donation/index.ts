import { createClient } from '@supabase/supabase-js';

declare const Deno: {
  env: {
    get(key: string): string | undefined;
  };
  serve: (handler: (req: Request) => Response | Promise<Response>) => void;
};

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { donationId } = await req.json();
    const GOOGLE_API_KEY = Deno.env.get('GOOGLE_API_KEY');
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    if (!GOOGLE_API_KEY) {
      throw new Error('GOOGLE_API_KEY is not configured');
    }

    // Get donation details
    const { data: donation, error: donationError } = await supabaseClient
      .from('donations')
      .select('*')
      .eq('id', donationId)
      .single();

    if (donationError) throw donationError;

    // Get all organizations with their current needs
    const { data: organizations, error: orgsError } = await supabaseClient
      .from('organizations')
      .select('*')
      .eq('verified', true);

    if (orgsError) throw orgsError;

    // Use Gemini to match donation with best organization
    const prompt = `You are an AI that matches food donations with organizations.
Consider: 1) organization needs, 2) urgency, 3) capacity, 4) location proximity, 5) priority score.
Return ONLY a JSON object with keys: organizationId (UUID), confidence (0-1).

Donation: ${JSON.stringify(donation)}
Organizations: ${JSON.stringify(organizations)}`;

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${GOOGLE_API_KEY}`
    , {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          { role: 'user', parts: [ { text: prompt } ] }
        ]
      })
    });

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '{}';
    const match = JSON.parse(text);

    // Update donation with matched organization
    await supabaseClient
      .from('donations')
      .update({ 
        matched_organization_id: match.organizationId,
        status: 'matched'
      })
      .eq('id', donationId);

    return new Response(JSON.stringify(match), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error in match-donation:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});

