import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { connectDB } from "@/lib/mongodb";
import OtpCode from "@/models/OtpCode";

export async function POST(req) {
  try {
    const body = await req.json();
    const email = String(body?.email || "").trim().toLowerCase();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;
    if (!smtpUser || !smtpPass) {
      return NextResponse.json(
        { error: "Email service is not configured (SMTP_USER / SMTP_PASS missing)." },
        { status: 500 }
      );
    }

    await connectDB();

    const code = String(Math.floor(100000 + Math.random() * 900000));
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    await OtpCode.deleteMany({ email });
    await OtpCode.create({ email, code, expiresAt });

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    await transporter.sendMail({
      from: `"Task Buddy" <${smtpUser}>`,
      to: email,
      subject: `${code} is your Task Buddy login code`,
      text: `Your Task Buddy login code is: ${code}\n\nThis code expires in 10 minutes.`,
      html: `
        <div style="font-family: sans-serif; max-width: 440px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 16px;">
          <h2 style="margin: 0 0 8px; color: #0f172a;">Task Buddy Login Code</h2>
          <p style="margin: 0 0 20px; color: #475569; font-size: 14px;">Use the 6-digit code below to sign in to Task Buddy:</p>
          <div style="font-size: 32px; font-weight: 700; letter-spacing: 6px; text-align: center; padding: 16px; background: #f0fdfa; color: #0d9488; border-radius: 12px;">
            ${code}
          </div>
          <p style="margin: 20px 0 0; color: #64748b; font-size: 12px;">This code expires in 10 minutes. If you didn't request this, you can safely ignore this email.</p>
        </div>
      `,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Send OTP error:", err);
    return NextResponse.json(
      { error: "Failed to send login code. Please try again." },
      { status: 500 }
    );
  }
}
