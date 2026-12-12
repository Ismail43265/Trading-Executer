import { Prisma } from "@prisma/client";
import { AuthRepository } from "./repositries/auth.repositries";
import { PasswordService } from "./services/password.service";
import { VerificationTokenService } from "./services/verification-token.service";
import { EmailService } from "./services/email.service";
import { AppError } from "../../common/errors/app-error";

export class AuthService {
  private authRepository = new AuthRepository();
  private passwordService = new PasswordService();
  private tokenService = new VerificationTokenService();
  private emailService = new EmailService();

  async register(data: {
    name: string;
    email: string;
    password: string;
  }) {
    const email = data.email.trim().toLowerCase();

    const existingUser =
      await this.authRepository.findUserByEmail(email);

    if (existingUser) {
      throw new AppError(
        "An account with this email already exists",
        409
      );
    }

    const passwordHash = await this.passwordService.hash(
      data.password
    );

    const verification = this.tokenService.generate();

    let user;

    try {
      user =
        await this.authRepository.createUserWithVerificationToken(
          {
            name: data.name.trim(),
            email,
            passwordHash,
          },
          {
            tokenHash: verification.tokenHash,
            expiresAt: verification.expiresAt,
          }
        );
    } catch (error) {
      // Handles concurrent registration attempts.
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        throw new AppError(
          "An account with this email already exists",
          409
        );
      }

      throw error;
    }

    let verificationEmailSent = true;

    try {
      await this.emailService.sendVerificationEmail(
        user.email,
        user.name,
        verification.rawToken
      );
    } catch (error) {
      verificationEmailSent = false;

      console.error(
        "Verification email delivery failed:",
        error
      );
    }

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      status: user.status,
      verificationEmailSent,
    };
  }
}
