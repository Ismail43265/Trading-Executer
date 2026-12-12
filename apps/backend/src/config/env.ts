import "dotenv/config";
import {safeParse, z} from "zod";

const envschema = z.object({
    NODE_ENV : z
        .enum(["development", "production", "test"])
        .default("development"),

    PORT : z.coerce.number().int().positive().default(5000),

    DATABASE_URL : z.string().min(1, "DATABSE URL is required"),

    FRONTEND_URL : z.string().url().default("http://localhost:5173"),
});

const parseENV = envschema.safeParse(process.env);

if(!parseENV.success){
    console.error("Invalid environment configuration:");
    console.error(parseENV.error.flatten().fieldErrors);
    process.exit(1);
}

export const env = parseENV.data;