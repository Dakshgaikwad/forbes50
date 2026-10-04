import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";
import type { User } from "../../drizzle/schema";
import * as db from "../db";
import { parse as parseCookieHeader } from "cookie";
import { COOKIE_NAME } from "@shared/const";

export type TrpcContext = {
  req: CreateExpressContextOptions["req"];
  res: CreateExpressContextOptions["res"];
  user: User | null;
};

export async function createContext(
  opts: CreateExpressContextOptions
): Promise<TrpcContext> {
  let user: User | null = null;

  try {
    // Standard cookie-based session
    const cookies = opts.req.headers.cookie ? parseCookieHeader(opts.req.headers.cookie) : {};
    const sessionToken = cookies[COOKIE_NAME];
    
    // Fallback to Bearer token
    const authHeader = opts.req.headers.authorization;
    let token = sessionToken;
    if (!token && authHeader?.startsWith("Bearer ")) {
      token = authHeader.substring(7);
    }

    if (token) {
      // Identity Provider Verification (e.g. Supabase Auth) pending.
      // For now, if a token exists, we mock a user or decode it.
      // In production, verify the JWT here.
    }
  } catch (error) {
    user = null;
  }

  return {
    req: opts.req,
    res: opts.res,
    user,
  };
}
