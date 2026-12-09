import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';

const GEMINI_API_KEY = Deno.env.get('GEMINI_API_KEY');

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    if (!GEMINI_API_KEY) {
      return new Response(
        JSON.stringify({ error: 'GEMINI_API_KEY is not configured in Edge Function secrets.' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { imageBase64, mimeType, roomTypeHint } = await req.json();

    const prompt = `Analyze this interior room photograph (${roomTypeHint || 'unknown room'}). Return a strict JSON object with:
{
  "roomType": "Living Room | Bedroom | Kitchen | Dining Room | Home Office | Bathroom",
  "estimatedStyle": "string",
  "lightingConditions": "string",
  "wallColors": [{"label": "string", "hex": "#RRGGBB"}],
  "floorColors": [{"label": "string", "hex": "#RRGGBB"}],
  "availableSpaceAssessment": "string",
  "clutteredAreas": ["string"],
  "emptySpaces": ["string"],
  "recommendedArrangements": ["string"],
  "roomImprovementSuggestions": ["string"],
  "boundingBoxes": [{"id": "string", "label": "string", "category": "furniture|window|door|clutter|open_zone", "box_2d": [0,0,1000,1000]}]
}`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                { inline_data: { mime_type: mimeType || 'image/jpeg', data: imageBase64 } },
              ],
            },
          ],
          generationConfig: { responseMimeType: 'application/json' },
        }),
      }
    );

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    const parsed = JSON.parse(text);

    return new Response(JSON.stringify(parsed), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: (err as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
