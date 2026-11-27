import { describe, expect, it } from "vitest";
import { ADMIN_SSO_GUARD_COOKIE, ADMIN_SSO_HINT_COOKIE, autoSigninAllowed, SSO_GUARD_COOKIE, SSO_HINT_COOKIE, SSO_GUARD_SECONDS, SSO_HINT_SECONDS, ssoCookieOpts, type AutoState } from "./oidcAuto";

const base: AutoState = { enabled: true, hint: true, guard: false, loggedIn: false };

describe("统一登录 · 受信任设备自动登录", () => {
  it("auto sign-in only with the hint, no recent attempt, not logged in, SSO configured", () => {
    expect(autoSigninAllowed(base)).toBe(true);
    expect(autoSigninAllowed({ ...base, hint: false })).toBe(false); // never used SSO here: unchanged
    expect(autoSigninAllowed({ ...base, guard: true })).toBe(false); // tried within 60s: no loop
    expect(autoSigninAllowed({ ...base, loggedIn: true })).toBe(false);
    expect(autoSigninAllowed({ ...base, enabled: false })).toBe(false);
  });

  it("cookies: HttpOnly, Lax, site-wide, Secure only on https; hint 30 days, guard 60 seconds", () => {
    expect(ssoCookieOpts(SSO_HINT_SECONDS, true)).toEqual({ httpOnly: true, sameSite: "lax", secure: true, path: "/", maxAge: 30 * 86400 });
    expect(ssoCookieOpts(SSO_GUARD_SECONDS, false)).toMatchObject({ secure: false, maxAge: 60 });
  });

  it("user console and admin console keep separate hint / guard cookies", () => {
    expect(new Set([SSO_HINT_COOKIE, SSO_GUARD_COOKIE, ADMIN_SSO_HINT_COOKIE, ADMIN_SSO_GUARD_COOKIE]).size).toBe(4);
  });
});
