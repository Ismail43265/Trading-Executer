import { Prisma } from "@prisma/client";
import { prisma } from "../../../config/database";

interface RegisterUserData {
  name: string;
  email: string;
  passwordHash: string;
}

interface VerificationData {
  tokenHash: string;
  expiresAt: Date;
}

export class AuthRepository {
  async findUserByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email },
    });
  }

  async createUserWithVerificationToken(
    userData: RegisterUserData,
    verificationData: VerificationData
  ) {
    return prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name: userData.name,
          email: userData.email,
          passwordHash: userData.passwordHash,
          status: "PENDING_VERIFICATION",
        },
      });

      await tx.verificationToken.create({
        data: {
          userId: user.id,
          tokenHash: verificationData.tokenHash,
          purpose: "EMAIL_VERIFICATION",
          expiresAt: verificationData.expiresAt,
        },
      });

      return user;
    });
  }
}
