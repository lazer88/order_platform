import { ADMIN_API, get, post, put } from "@/api/request";

// 短信验证码
export const sendSmsCode = (data: object) => post(`${ADMIN_API}/smsCode/sendSmsCode`, { data })

// 换绑手机号短信验证
export const sendSmsCodeForCheck = (data: object) => post(`${ADMIN_API}/smsCode/sendSmsCodeForCheck`, { data })