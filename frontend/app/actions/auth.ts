"use server";

import { redirect } from "next/navigation";
import { errorMessage } from "@/lib/http-client";
import { getSafeRedirectTo } from "@/lib/navigation";
import { clearSession, setSessionToken } from "@/lib/session";
import type { ActionResult } from "@/lib/types";
import { authService } from "@/services/auth-service";

const field = (formData: FormData, name: string) => formData.get(name)?.toString().trim() ?? "";

export async function loginAction(_: ActionResult, formData: FormData): Promise<ActionResult> {
  const email = field(formData, "email");
  const password = formData.get("password")?.toString() ?? "";
  if (!email || !password) return { error: "Enter your email and password." };

  try {
    await setSessionToken(await authService.login(email, password));
  } catch (error) {
    return { error: errorMessage(error, "Couldn't sign you in. Try again.") };
  }
  redirect(getSafeRedirectTo(formData.get("redirectTo")?.toString()));
}

export async function registerAction(_: ActionResult, formData: FormData): Promise<ActionResult> {
  const name = field(formData, "name");
  const email = field(formData, "email");
  const password = formData.get("password")?.toString() ?? "";
  if (!name || !email || !password) return { error: "Fill in your name, email, and password." };
  if (password.length < 8) return { error: "Use at least 8 characters for your password." };

  try {
    await authService.register({ name, email, password });
    await setSessionToken(await authService.login(email, password));
  } catch (error) {
    return { error: errorMessage(error, "Couldn't create your account. Try again.") };
  }
  redirect(getSafeRedirectTo(formData.get("redirectTo")?.toString()));
}

export async function logoutAction() {
  await clearSession();
  redirect("/");
}
