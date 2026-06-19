"use server";

import { AuthError } from "next-auth";
import { signIn } from "@/auth";

export interface SignInResult {
  error?: string;
}

export async function signInAction(formData: FormData): Promise<SignInResult> {
  try {
    await signIn("credentials", {
      email: formData.get("email"),
      password: formData.get("password"),
      redirectTo: "/transactions/demo-txn",
    });
    return {};
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Invalid email or password." };
    }
    throw error;
  }
}
