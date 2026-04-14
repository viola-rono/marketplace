// @ts-ignore
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
// @ts-ignore
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

declare const Deno: {
  env: {
    get(name: string): string | undefined;
  };
};

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const GROQ_API_KEY = Deno.env.get("GROQ_API_KEY");
    if (!GROQ_API_KEY) throw new Error("GROQ_API_KEY not configured");

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { action, user_id, event_type, details, content } = await req.json();

    if (action === "log_event") {
      // Calculate risk score based on event type
      const riskScores: Record<string, number> = {
        spam_message: 30,
        scam_keywords: 40,
        suspicious_behavior: 20,
        failed_login: 10,
        rapid_posting: 35,
        reported_by_user: 25,
        listing_edit: 5,
        normal_message: 0,
        normal_transaction: 0,
      };

      const score = riskScores[event_type] || 0;

      // Log the event
      await supabase.from("moderation_events").insert({
        user_id,
        event_type,
        details: details || {},
        risk_score: score,
      });

      // Update user risk score
      const { data: currentScore } = await supabase
        .from("user_risk_scores")
        .select("*")
        .eq("user_id", user_id)
        .single();

      if (currentScore) {
        const newScore = Math.min(100, currentScore.score + score);
        let status = "active";
        if (newScore >= 70) status = "restricted";
        else if (newScore >= 40) status = "warned";

        await supabase
          .from("user_risk_scores")
          .update({ score: newScore, status, last_evaluated_at: new Date().toISOString() })
          .eq("user_id", user_id);

        // Create notification for warnings
        if (status === "warned" && currentScore.status === "active") {
          await supabase.from("notifications").insert({
            user_id,
            type: "system",
            title: "Account Warning",
            body: "Your account has been flagged for suspicious activity. Please review our terms of service.",
          });
        }

        if (status === "restricted" && currentScore.status !== "restricted") {
          await supabase.from("notifications").insert({
            user_id,
            type: "system",
            title: "Account Restricted",
            body: "Your account has been restricted due to policy violations. Contact support for assistance.",
          });
        }

        return new Response(JSON.stringify({ score: newScore, status }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      return new Response(JSON.stringify({ score, status: "active" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "analyze_content") {
      // Use Groq AI to analyze content for abuse
      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${GROQ_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          messages: [
            {
              role: "system",
              content: `You are a content moderation AI for an online marketplace. Analyze the following content and return a JSON response with:
- "risk_score": number 0-100 (0=safe, 100=extremely dangerous)
- "flags": array of detected issues (e.g., "spam", "scam", "hate_speech", "fraud", "prohibited_item")
- "recommendation": one of "allow", "warn", "restrict", "review"
- "reason": brief explanation

Be strict about scam patterns, fake products, and fraud. Look for:
- Unrealistic prices (too good to be true)
- Scam keywords (wire transfer, Western Union, advance payment)
- Prohibited items (weapons, drugs, counterfeit)
- Spam patterns (excessive caps, repetitive text)
Only respond with valid JSON.`,
            },
            { role: "user", content: `Analyze this marketplace content:\n${content}` },
          ],
          temperature: 0.1,
          max_tokens: 500,
        }),
      });

      if (!response.ok) {
        const errText = await response.text();
        console.error("Groq API error:", response.status, errText);
        return new Response(JSON.stringify({ error: "AI analysis failed" }), {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const aiData = await response.json();
      const analysisText = aiData.choices?.[0]?.message?.content || "{}";

      let analysis;
      try {
        analysis = JSON.parse(analysisText);
      } catch {
        analysis = { risk_score: 0, flags: [], recommendation: "allow", reason: "Could not parse AI response" };
      }

      // Log the moderation event
      if (user_id) {
        await supabase.from("moderation_events").insert({
          user_id,
          event_type: "content_analysis",
          details: { content_preview: content?.substring(0, 200), analysis },
          risk_score: analysis.risk_score || 0,
        });
      }

      return new Response(JSON.stringify(analysis), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ error: "Invalid action" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("Moderation error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
