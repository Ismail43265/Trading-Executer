import crypto from "node:crypto";

export class VerificationTokenService {
  generate() {
    const rawToken = crypto.randomBytes(32).toString("hex");

    const tokenHash = crypto
      .createHash("sha256")
      .update(rawToken)
      .digest("hex");

    const expiresAt = new Date(
      Date.now() + 24 * 60 * 60 * 1000
    );

    return {
      rawToken,
      tokenHash,
      expiresAt,
    };
  }

  hash(token: string): string {
    return crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");
  }
}
