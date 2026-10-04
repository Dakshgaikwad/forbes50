import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";
import type { User } from "../../drizzle/schema";
import * as db from "../db";
import { parse as parseCookieHeader } from "cookie";
import { COOKIE_NAME } from "@shared/const";
import { createClient } from "@supabase/supabase-js";
import { ENV } from "./env";

const supabaseUrl = ENV.supabaseUrl || "https://hzupvzvrncsotultnwgj.supabase.co";
const supabaseAnonKey = ENV.supabaseAnonKey || "sb_publishable_UaF5TmzMfnqh71HRvTJ-Ng_FzLOuuLK";
const supabase = createClient(supabaseUrl, supabaseAnonKey);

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
    const authHeader = opts.req.headers.authorization;
    let token = "";
    if (authHeader?.startsWith("Bearer ")) {
      token = authHeader.substring(7);
    }

    if (token) {
      const { data, error } = await supabase.auth.getUser(token);
      if (!error && data?.user) {
        // Sync or get the user from our DB
        const openId = data.user.id;
        user = (await db.getUserByOpenId(openId)) || null;
        if (!user) {
          await db.upsertUser({
            openId,
            email: data.user.email ?? null,
            name: data.user.user_metadata?.full_name ?? null,
            loginMethod: "supabase",
            lastSignedIn: new Date(),
          });
          user = (await db.getUserByOpenId(openId)) || null;
        }
      }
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
