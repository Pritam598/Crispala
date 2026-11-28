import Razorpay from "razorpay";
import { NextRequest, NextResponse } from "next/server";
import { adminSupabase, authenticatedUser } from "@/lib/server/supabase-admin";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const user = await authenticatedUser(request);
  const client = adminSupabase();
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!user) return NextResponse.json({ error: "Sign in is required." }, { status: 401 });
  if (!client || !keyId || !keySecret) return NextResponse.json({ error: "Razorpay is not configured." }, { status: 503 });
  const { orderId } = await request.json().catch(() => ({}));
  if (typeof orderId !== "string") return NextResponse.json({ error: "orderId is required." }, { status: 400 });
  const { data: order } = await client.from("orders").select("id, order_number, total_amount, user_id, payment_status").eq("id", orderId).maybeSingle();
  if (!order || order.user_id !== user.id) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  if (order.payment_status === "paid") return NextResponse.json({ error: "Order is already paid." }, { status: 409 });
  const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
  const payment = await razorpay.orders.create({ amount: order.total_amount, currency: "INR", receipt: order.order_number, notes: { crispala_order_id: order.id } });
  await client.from("orders").update({ razorpay_order_id: payment.id }).eq("id", order.id);
  return NextResponse.json({ keyId, razorpayOrderId: payment.id, amount: order.total_amount, currency: "INR", orderNumber: order.order_number });
}
