import nodemailer from "nodemailer";

export class EmailService {
  private transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === "true",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD,
    },
  });

  async sendVerificationEmail(
    email: string,
    name: string,
    rawToken: string
  ) {
    const frontendUrl = process.env.FRONTEND_URL;

    if (!frontendUrl) {
      throw new Error("FRONTEND_URL is missing");
    }

    const verificationUrl = new URL(
      "/verify-email",
      frontendUrl
    );

    verificationUrl.searchParams.set("token", rawToken);

    await this.transporter.sendMail({
      from: process.env.SMTP_FROM,
      to: email,
      subject: "Verify your Trading Executor account",
      text: `Hello ${name}, verify your email here: ${verificationUrl.toString()}`,
      html: `
        <h2>Welcome ${name}!</h2>
        <p>Please verify your email address.</p>
        <a href="${verificationUrl.toString()}">
          Verify Email
        </a>
        <p>This link expires in 24 hours.</p>
      `,
    });
  }
}
