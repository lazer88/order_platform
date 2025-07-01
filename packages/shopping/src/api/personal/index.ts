import { ADMIN_API, get, post, put } from "@/api/request";

// 用户详情
export const getUserDetail = (id: number) => get(`${ADMIN_API}/users/${id}`)

// 更新密码
// export const updatePassword = (data: object) => post(`${ADMIN_API}/users/updatePassword`, { data })

// 绑定手机号
// export const bindPhoneNumber = (data: object) => put(`${ADMIN_API}/users/bindPhoneNumber`, { data })

// // 换绑手机号短信验证
// export const sendSmsCodeForCheck = (data: object) => post(`${ADMIN_API}/smsCode/sendSmsCodeForCheck`, { data })

// // 换绑手机号
// export const changeBindPhoneNumber = (data: object) => put(`${ADMIN_API}/users/changeBindPhoneNumber`, { data })
