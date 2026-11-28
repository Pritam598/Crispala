import { NextRequest, NextResponse } from "next/server";
import { adminSupabase, authenticatedUser } from "@/lib/server/supabase-admin";

export const runtime = "nodejs";
const shiprocketUrl = "https://apiv2.shiprocket.in/v1/external";

async function token() {
  const email = process.env.SHIPROCKET_EMAIL;
  const password = process.env.SHIPROCKET_PASSWORD;
  if (!email || !password) return null;
  const result = await fetch(`${shiprocketUrl}/auth/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }), cache: "no-store" });
  const payload = await result.json().catch(() => ({}));
  return result.ok ? payload.token as string | undefined : null;
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ orderId: string }> }) {
  const user = await authenticatedUser(request);
  const client = adminSupabase();
  if (!user) return NextResponse.json({ error: "Sign in is required." }, { status: 401 });
  if (!client) return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  const { orderId } = await params;
  const { data: order } = await client.from("orders").select("id, user_id, shipment_id, awb_code").eq("id", orderId).maybeSingle();
  if (!order || order.user_id !== user.id) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  const auth = await token();
  if (!auth || (!order.shipment_id && !order.awb_code)) return NextResponse.json({ error: "Live tracking is not available for this order yet." }, { status: 503 });
  const path = order.shipment_id ? `/courier/track/shipment/${order.shipment_id}` : `/courier/track/awb/${order.awb_code}`;
  const result = await fetch(`${shiprocketUrl}${path}`, { headers: { Authorization: `Bearer ${auth}` }, cache: "no-store" });
  const payload = await result.json().catch(() => ({}));
  if (!result.ok) return NextResponse.json({ error: "Shiprocket tracking could not be retrieved." }, { status: 502 });
  return NextResponse.json(payload);
}
