import "server-only";
import { createClient } from "@/lib/http-client";

export const authService = {
  async register(input: { email: string; password: string; name: string }) {
    await createClient().post("/auth/register", input);
  },

  async login(email: string, password: string): Promise<string> {
    const data = await createClient().post<{ access_token: string }>("/auth/login", {
      email,
      password,
    });
    return data.access_token;
  },
};
