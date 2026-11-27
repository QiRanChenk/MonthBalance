/**
 * 「受信任设备」自动统一登录（纯函数，方便单测）。
 *
 * 用统一登录成功进来过的浏览器会拿到一个 30 天的 HttpOnly 提示 Cookie（SSO_HINT_COOKIE）。本地会话过期、前端把人带到
 * /login 时，登录页问 /api/oidc/status：有提示、没有刚试过的防循环 Cookie（SSO_GUARD_COOKIE，60 秒）、地址上没有
 * oidc_error → 登录页自己跳 /api/oidc/login?auto=1&next=…；Casdoor 会话还在就直接带 code 回来，用户看不到登录页。
 * 从没用过统一登录的浏览器没有提示，行为不变。显式退出、前台统一登录回调失败时清掉提示。
 * 只在登录页（HTML 页面导航）里发生；接口请求从不因此被重定向。
 * 后台同理：管理员统一登录成功写 ADMIN_SSO_HINT_COOKIE，/admin/login 问 /api/oidc/admin/status，自动跳
 * /api/oidc/admin/login?auto=1；只用密码登录的管理员不受影响。
 */

export const SSO_HINT_COOKIE = "book_sso";
export const SSO_GUARD_COOKIE = "book_sso_try";
// 后台（/admin/login，管理员统一登录）用自己的一对 Cookie，语义相同、互不影响
export const ADMIN_SSO_HINT_COOKIE = "book_admin_sso";
export const ADMIN_SSO_GUARD_COOKIE = "book_admin_sso_try";
export const SSO_HINT_SECONDS = 30 * 24 * 60 * 60;
export const SSO_GUARD_SECONDS = 60;

export type AutoState = { enabled: boolean; hint: boolean; guard: boolean; loggedIn: boolean };

/** 登录页该不该自己去统一登录。 */
export function autoSigninAllowed(s: AutoState): boolean {
  return s.enabled && s.hint && !s.guard && !s.loggedIn;
}

/** 两个 Cookie 的属性：HttpOnly、Lax、https 时 Secure、整站路径。 */
export function ssoCookieOpts(maxAge: number, secure: boolean) {
  return { httpOnly: true, sameSite: "lax" as const, secure, path: "/", maxAge };
}
