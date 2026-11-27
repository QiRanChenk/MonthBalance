import { safeNext } from "~/lib/oidc";

/**
 * 前台：跳 Casdoor 登录；?mode=link 时为当前登录的账号「绑定统一账号」。只会得到前台会话。
 * ?auto=1：登录页在受信任设备上自动发起（lib/oidcAuto.ts）。没有提示或 60 秒内刚试过 → 回登录页显示按钮，不再自动跳。
 */
export default defineEventHandler(async (event) => {
  const q = getQuery(event);
  const mode = q.mode === "link" ? "link" : "login";
  if (mode === "link") {
    const uid = oidcTokenUserId(event, true);
    if (!uid) return oidcFail(event, "expired", "link requested without a session", mode);
    return oidcStart(event, mode, "/calendar", String(uid));
  }
  const next = String(q.next ?? "/");
  if (q.auto === "1") {
    if (!oidcAutoSignin(event)) return sendRedirect(event, `/login?callbackUrl=${encodeURIComponent(safeNext(next))}`, 302);
    oidcSetGuard(event);
  }
  return oidcStart(event, mode, next);
});
