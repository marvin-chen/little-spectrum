import { createClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";
import { PUBLISHABLE, URL, anonymousUser, service, token } from "./helpers";

describe("recovery codes", () => {
  it("hides code hashes from signed-in users and blocks them from writing", async () => {
    const ada = await anonymousUser("Ada");
    const { error: seedError } = await service().from("recovery_codes").insert({ user_id: ada.id, code_hash: token() });
    expect(seedError).toBeNull();

    const { data } = await ada.client.from("recovery_codes").select("code_hash");
    expect(data ?? []).toEqual([]);

    const { error } = await ada.client.from("recovery_codes").insert({ user_id: ada.id, code_hash: "forged" });
    expect(error).not.toBeNull();
  });

  it("restores the same guest through a placeholder email without a sign-in mail", async () => {
    const ada = await anonymousUser("Ada");
    const placeholder = `${ada.id}@guest.invalid`;
    const admin = service();
    const { error: setError } = await admin.auth.admin.updateUserById(ada.id, {
      email: placeholder,
      email_confirm: true,
    });
    expect(setError).toBeNull();

    const { data: link, error: linkError } = await admin.auth.admin.generateLink({
      type: "magiclink",
      email: placeholder,
    });
    expect(linkError).toBeNull();

    const phone = createClient(URL, PUBLISHABLE, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data, error } = await phone.auth.verifyOtp({
      token_hash: link!.properties!.hashed_token,
      type: "magiclink",
    });
    expect(error).toBeNull();
    expect(data.user?.id).toBe(ada.id);
    expect(data.session).not.toBeNull();
  });
});
