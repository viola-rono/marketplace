// @ts-ignore
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

declare const Deno: {
  env: {
    get(name: string): string | undefined;
  };
  serve(handler: (req: Request) => Response | Promise<Response>): void;
};

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const PESAPAL_BASE = "https://pay.pesapal.com/v3";

async function getPesaPalToken(): Promise<string> {
  const res = await fetch(`${PESAPAL_BASE}/api/Auth/RequestToken`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      consumer_key: Deno.env.get("PESAPAL_CONSUMER_KEY"),
      consumer_secret: Deno.env.get("PESAPAL_CONSUMER_SECRET"),
    }),
  });
  const data = await res.json();
  if (!data.token) throw new Error("Failed to get PesaPal token: " + JSON.stringify(data));
  return data.token;
}

async function registerIPN(token: string, callbackUrl: string): Promise<string> {
  const res = await fetch(`${PESAPAL_BASE}/api/URLSetup/RegisterIPN`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      url: callbackUrl,
      ipn_notification_type: "GET",
    }),
  });
  const data = await res.json();
  return data.ipn_id;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const url = new URL(req.url);
    const action = url.searchParams.get("action");

    // Handle IPN callback
    if (action === "ipn") {
      const orderTrackingId = url.searchParams.get("OrderTrackingId");
      const orderMerchantReference = url.searchParams.get("OrderMerchantReference");

      if (orderTrackingId && orderMerchantReference) {
        const token = await getPesaPalToken();
        const statusRes = await fetch(
          `${PESAPAL_BASE}/api/Transactions/GetTransactionStatus?orderTrackingId=${orderTrackingId}`,
          {
            headers: {
              Accept: "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );
        const statusData = await statusRes.json();

        if (statusData.payment_status_description === "Completed") {
          const parts = orderMerchantReference.split("_");
          if (parts.length >= 4) {
            const productId = parts[1];
            const tierId = parts[2];

            const tierDurations: Record<string, number> = {
              starter: 7, basic: 14, standard: 21, pro: 30,
              premium: 30, ultra: 30, mega: 60,
            };
            const days = tierDurations[tierId] || 14;
            const expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();

            await supabase
              .from("products")
              .update({ boosted: true, boost_expires_at: expiresAt, status: "approved" })
              .eq("id", productId);

            const { data: product } = await supabase
              .from("products")
              .select("seller_id, title")
              .eq("id", productId)
              .single();

            if (product) {
              await supabase.from("notifications").insert({
                user_id: product.seller_id,
                title: "Boost Activated! 🚀",
                body: `Your product "${product.title}" is now boosted for ${days} days.`,
                type: "boost",
              });
            }
          }
        }
      }

      return new Response("OK", { status: 200, headers: corsHeaders });
    }

    // Handle payment initiation
    if (req.method === "POST") {
      const body = await req.json();
      const { product_id, tier_id, tier_price, tier_name, user_id, user_email, callback_url } = body;

      if (!product_id || !tier_id || !tier_price || !user_id || !user_email) {
        return new Response(
          JSON.stringify({ error: "Missing required fields" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const token = await getPesaPalToken();

      const ipnUrl = `${supabaseUrl}/functions/v1/pesapal-payment?action=ipn`;
      const ipnId = await registerIPN(token, ipnUrl);

      const merchantReference = `boost_${product_id}_${tier_id}_${user_id}`;

      const orderRes = await fetch(`${PESAPAL_BASE}/api/Transactions/SubmitOrderRequest`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          id: merchantReference,
          currency: "USD",
          amount: tier_price,
          description: `SokoMtaani ${tier_name} Boost`,
          callback_url: callback_url || `${supabaseUrl}/functions/v1/pesapal-payment?action=ipn`,
          notification_id: ipnId,
          billing_address: {
            email_address: user_email,
          },
        }),
      });

      const orderData = await orderRes.json();

      if (orderData.redirect_url) {
        return new Response(
          JSON.stringify({ redirect_url: orderData.redirect_url, order_tracking_id: orderData.order_tracking_id }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      } else {
        return new Response(
          JSON.stringify({ error: "Failed to create order", details: orderData }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    }

    return new Response(
      JSON.stringify({ error: "Invalid request" }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err: any) {
    return new Response(
      JSON.stringify({ error: err.message }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
