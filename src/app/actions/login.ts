"use server";

import { prisma } from "@/lib/prisma";

export type LoginState = { success: true } | { success: false; error: string } | null;

export async function login(
  _prev: LoginState,
  formData: FormData
): Promise<LoginState> {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  const account = await prisma.account.findUnique({ where: { email } });

  if (!account || account.password !== password) {
    return { success: false, error: "Invalid email or password." };
  }

  return { success: true };
}
