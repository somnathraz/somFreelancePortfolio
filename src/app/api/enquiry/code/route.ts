import { NextRequest, NextResponse } from "next/server";
import { sendEnquiryCode } from "@/lib/email";
import { allowCodeSend, createCode, normalizeEmail } from "@/lib/enquiry-code";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const email = normalizeEmail(body?.email);
  if (!email) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (!allowCodeSend(email, ip)) {
    return NextResponse.json(
      { error: "Too many codes requested. Please try again later or use WhatsApp." },
      { status: 429 }
    );
  }

  try {
    const { code, token } = createCode(email);
    await sendEnquiryCode(email, code);
    return NextResponse.json({ token });
  } catch (error) {
    console.error("Error sending enquiry code:", error);
    return NextResponse.json(
      { error: "We couldn't send the code. Please try again or use WhatsApp." },
      { status: 500 }
    );
  }
}
