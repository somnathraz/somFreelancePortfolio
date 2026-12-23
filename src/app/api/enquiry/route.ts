import { NextRequest, NextResponse } from "next/server";
import { sendEnquiryNotification } from "@/lib/email";
import { claimCode, normalizeEmail } from "@/lib/enquiry-code";

const MVP_STAGES = new Set([
  "Idea / validating",
  "Ready to build",
  "Already have something live",
  "Need to rebuild / fix an MVP",
]);

const CONTACT_STAGES = new Set(["New product", "Existing system"]);

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = normalizeEmail(body.email);
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";
    const building = typeof body.building === "string" ? body.building.trim() : "";
    const stage = typeof body.stage === "string" ? body.stage.trim() : "";
    const budget = typeof body.budget === "string" ? body.budget.trim() : "";
    const launchDate = typeof body.launchDate === "string" ? body.launchDate.trim() : "";
    const source =
      typeof body.source === "string" ? body.source.trim() : "saas-mvp-development";
    const supportNeeded =
      typeof body.supportNeeded === "string" ? body.supportNeeded.trim() : undefined;
    const engagement =
      typeof body.engagement === "string" ? body.engagement.trim() : undefined;
    const timezone =
      typeof body.timezone === "string" ? body.timezone.trim() : undefined;

    if (!email) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }

    if (!name || !building || !stage || !budget) {
      return NextResponse.json(
        { error: "Name, project details, stage, and budget are required." },
        { status: 400 }
      );
    }

    if (
      name.length > 120 ||
      phone.length > 40 ||
      building.length > 2000 ||
      budget.length > 120
    ) {
      return NextResponse.json({ error: "One or more fields are too long." }, { status: 400 });
    }

    const allowedStages = source === "contact" ? CONTACT_STAGES : MVP_STAGES;
    if (!allowedStages.has(stage)) {
      return NextResponse.json({ error: "Invalid stage selection." }, { status: 400 });
    }

    const check = claimCode(email, body.code, body.codeToken);
    if (!check.ok) {
      return NextResponse.json({ error: check.error }, { status: 400 });
    }

    try {
      await sendEnquiryNotification({
        name,
        email,
        phone: phone || undefined,
        building,
        stage,
        budget,
        launchDate: launchDate || "Not specified",
        source,
        supportNeeded,
        engagement,
        timezone,
      });
    } catch (error) {
      check.release();
      throw error;
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error submitting enquiry:", error);
    return NextResponse.json(
      { error: "Failed to submit enquiry. Please try again or use WhatsApp." },
      { status: 500 }
    );
  }
}
