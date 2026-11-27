/** /admin/login 用：是否显示「用统一账号登录」；auto = 受信任设备该直接自动统一登录（lib/oidcAuto.ts）。 */
export default defineEventHandler((event) => success({ enabled: Boolean(oidcConfig()), auto: oidcAutoSignin(event, "admin") }));
