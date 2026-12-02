import config from "../../config";

// Two-factor authentication is optional for everyone, the Beheerder included: each person
// turns it on or off themselves. Set ADMIN_2FA_REQUIRED=true to make it mandatory for
// the Beheerder again (FR-AUTH-04).
export const requiresTwoFactor = (role: string) =>
  config.admin_2fa_required && (role === "ADMIN" || role === "SUPERADMIN");
