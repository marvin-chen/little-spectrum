import "server-only";
import { GUEST_EMAIL_DOMAIN, formatRecoveryCode, generateRecoveryCode, hashRecoveryCode } from "@/lib/recoveryCode";
import { createServiceClient } from "@/lib/supabase/server";

// Creates a new code and replaces any earlier one. Guests get a placeholder email so the code can restore a session.
export async function saveRecoveryCode(userId: string, hasEmail: boolean): Promise<string> {
  const admin = createServiceClient();
  if (!hasEmail) {
    const { error } = await admin.auth.admin.updateUserById(userId, {
      email: `${userId}@${GUEST_EMAIL_DOMAIN}`,
      email_confirm: true,
    });
    if (error) throw new Error(error.message);
  }
  const code = generateRecoveryCode();
  const { error } = await admin
    .from("recovery_codes")
    .upsert({ user_id: userId, code_hash: await hashRecoveryCode(code) }, { onConflict: "user_id" });
  if (error) throw new Error(error.message);
  return formatRecoveryCode(code);
}

export async function hasRecoveryCode(userId: string): Promise<boolean> {
  const { data, error } = await createServiceClient()
    .from("recovery_codes")
    .select("user_id")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return Boolean(data);
}

// Returns the account a normalized code belongs to, or null when no account matches.
export async function findRecoveryAccount(code: string): Promise<{ userId: string; email: string } | null> {
  const admin = createServiceClient();
  const { data, error } = await admin
    .from("recovery_codes")
    .select("user_id")
    .eq("code_hash", await hashRecoveryCode(code))
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;
  const { data: found, error: userError } = await admin.auth.admin.getUserById(data.user_id);
  if (userError || !found.user?.email) return null;
  return { userId: data.user_id, email: found.user.email };
}
