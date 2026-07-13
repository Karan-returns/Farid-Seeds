"use server";

import {
  requestOtp as requestOtpImpl,
  registerWithEmail as registerWithEmailImpl,
} from "@/lib/auth";

export async function requestOtp(phone: string) {
  return requestOtpImpl(phone);
}

export async function registerWithEmail(input: {
  name: string;
  email: string;
  password: string;
  phone?: string;
}) {
  return registerWithEmailImpl(input);
}
