import { get, post, del, OAUTH, ADMIN_API, put } from '@/api/request'

// 登录
export const login = (data: object) => post(`${OAUTH}/token`, { data })

// 退出登录
export const closeLogin = () => del(`${OAUTH}/logout`)

// 获取用户菜单
export const getMenus = () => get(`${ADMIN_API}/sysMenu/userMenu`)

// 用户列表
export const userList = () => get(`/user/list`)

// 验证码
export const getCaptcha = () => get('/captcha')

// 短信验证码
export const sendSmsCode = (data: object) => post(`${ADMIN_API}/smsCode/sendSmsCode`, { data })

// 根据用户手机号找回密码
export const retrievePassword = (data: object) => post(`${ADMIN_API}/users/retrievePasswordByMobileNumber`, { data })

// 更新密码
export const updatePassword = (data: object) => post(`${ADMIN_API}/users/updatePassword`, { data })

// 跨系统认证获取token
export const getSystemToken = (tenantld: number) => get(`${OAUTH}/crossSystemAuth/${tenantld}`)

// 双因子验证绑定手机号
export const twoFactorBindPhoneNumber = (data: object) => put(`${ADMIN_API}/users/twoFactorBindPhoneNumber`, { data })

// 获取密码有效期
export const getPasswordExpiry = () => post(`${ADMIN_API}/sysPasswordExpiry/getPasswordExpiry`)

// 获取行为验证码开关
export const getSilderSwitch = () => get(`${ADMIN_API}/sliderCaptcha/sliderCaptchaEnable`)

