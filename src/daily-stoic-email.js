import "dotenv/config";
import ollama from "ollama";
import nodemailer from "nodemailer";

const today = new Date().toLocaleDateString("en-US", {
  weekday: "long", year: "numeric", month: "long", day: "numeric",
});

console.log("Fetching today's Stoic reading...");

const response = await ollama.chat({
  model: "llama3.1:8b",
  format: "json",
  messages: [
    {
      role: "system",
      content: `You are a Stoic philosophy expert. Respond only with a JSON object containing exactly these fields:
"theme": a single Stoic concept or virtue
"quote": an authentic or inspired Stoic quote, 1-3 sentences
"author": Stoic philosopher name with approximate dates
"explanation": 2-3 sentences connecting the quote to modern daily life
"reflection": one thoughtful question to carry through the day`,
    },
    {
      role: "user",
      content: `Give me the Daily Stoic reading for ${today}.`,
    },
  ],
});

const { theme, quote, author, explanation, reflection } = JSON.parse(response.message.content);

const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#0f0f0f;font-family:Georgia,serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0f0f0f;padding:40px 0;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background:#1a1a1a;border-radius:8px;overflow:hidden;">

        <!-- Header -->
        <tr>
          <td style="padding:40px 48px 32px;border-bottom:1px solid #333;">
            <p style="margin:0 0 4px;font-size:22px;font-weight:bold;color:#67e8f9;letter-spacing:2px;">❆ THE DAILY STOIC</p>
            <p style="margin:0;font-size:13px;color:#666;">${today}</p>
          </td>
        </tr>

        <!-- Theme -->
        <tr>
          <td style="padding:32px 48px 0;">
            <p style="margin:0 0 6px;font-size:11px;font-weight:bold;color:#facc15;letter-spacing:2px;text-transform:uppercase;">Theme</p>
            <p style="margin:0;font-size:20px;font-weight:bold;color:#f5f5f5;">${theme}</p>
          </td>
        </tr>

        <!-- Quote -->
        <tr>
          <td style="padding:32px 48px 0;">
            <p style="margin:0 0 12px;font-size:11px;font-weight:bold;color:#d946ef;letter-spacing:2px;text-transform:uppercase;">Quote</p>
            <p style="margin:0 0 12px;font-size:17px;font-style:italic;color:#e5e5e5;line-height:1.7;">"${quote}"</p>
            <p style="margin:0;font-size:13px;color:#67e8f9;">— ${author}</p>
          </td>
        </tr>

        <!-- Divider -->
        <tr>
          <td style="padding:32px 48px 0;">
            <hr style="border:none;border-top:1px solid #333;margin:0;">
          </td>
        </tr>

        <!-- Meaning -->
        <tr>
          <td style="padding:32px 48px 0;">
            <p style="margin:0 0 12px;font-size:11px;font-weight:bold;color:#4ade80;letter-spacing:2px;text-transform:uppercase;">Meaning</p>
            <p style="margin:0;font-size:15px;color:#d4d4d4;line-height:1.8;">${explanation}</p>
          </td>
        </tr>

        <!-- Divider -->
        <tr>
          <td style="padding:32px 48px 0;">
            <hr style="border:none;border-top:1px solid #333;margin:0;">
          </td>
        </tr>

        <!-- Reflection -->
        <tr>
          <td style="padding:32px 48px 0;">
            <p style="margin:0 0 12px;font-size:11px;font-weight:bold;color:#60a5fa;letter-spacing:2px;text-transform:uppercase;">Today's Question</p>
            <p style="margin:0;font-size:15px;font-style:italic;color:#d4d4d4;line-height:1.8;">${reflection}</p>
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="padding:40px 48px;margin-top:32px;">
            <hr style="border:none;border-top:1px solid #333;margin:0 0 24px;">
            <p style="margin:0;font-size:12px;color:#555;text-align:center;letter-spacing:1px;">Live according to nature. Practice virtue.</p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>
`;

const transporter = nodemailer.createTransport({
  service: "gmail",
  port: 465,
  secure: true,
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

console.log("Sending email...");

await transporter.sendMail({
  from: `"The Daily Stoic" <${process.env.GMAIL_USER}>`,
  to: process.env.GMAIL_USER,
  subject: `The Daily Stoic — ${theme} | ${today}`,
  html,
});

console.log(`Email sent to ${process.env.GMAIL_USER}`);
