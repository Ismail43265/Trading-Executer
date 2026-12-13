import { Request, Response, NextFunction } from "express";
import { AuthService } from "./auth.service";
import { success } from "zod";

export class AuthController {
    private authService = new AuthService();

    register = async (req: Request, res: Response, next: NextFunction): Promise<void> =>{
        try{
            const result = await this.authService.register(req.body);

            res.status(201).json({
                success: true,
                message: result.verificationEmailSent
                    ? "Registration successful. Please verify your email."
                    : "Registration successful, but verification email could not be sent.",
                    data: result,
            });
        }
        catch(error){
            next(error);
        }
    }
}