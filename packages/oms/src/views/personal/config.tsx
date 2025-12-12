import { FormInstance, Schema } from '@/components/form-render'
import React, { ChangeEvent, RefObject } from '@shared/deps/react'
import { REG_EXP } from '@/const';
import { characterLevel, newPasswordExp, passwordExp, passwordStrengthValidator } from '@shared/src/views/login/config';
import { CODETYPE } from '@shared/src/views/login/interface';

const POSITION: Record<string, string> = {
	1: '负责人',
	2: '普通员工'
}

const PASSWORD_STRENGTH: Record<string, { value: string; color: string }> = {
	1: {
		value: '低',
		color: 'error'
	},
	2: {
		value: '中',
		color: 'processing'
	},
	3: {
		value: '高',
		color: 'success'
	}
}

const DRAWER_TITLE: Record<string, string> = {
	1: '修改密码',
	2: '绑定密保手机号',
	3: '修改绑定手机号'
}

const passwordInspect: React.FC<{ value?: number }> = ({ value }) => {
	const weak = value ? ' is-through' : ''
	const isCenter = [2, 3].includes(value || 0) ? ' is-through' : ''
	const center = `item item-2${value === 2 ? ' active' : ''}${isCenter}`
	const strong = `item item-3${value === 3 ? ' active is-through' : ''}`
	return (
		<div className="password-strength">
			<div className={`item item-1${value === 1 ? ' active' : ''}${weak}`}>弱</div>
			<div className={center}>中</div>
			<div className={strong}>强</div>
		</div>
	)
}

const updatePasswordSchema: (ref: RefObject<FormInstance>, username: string) => Schema = (ref, username) => {
	return {
		type: 'object',
		displayType: 'row',
		fieldCol: 19,
		properties: {
			username: {
				type: 'string',
				title: '账号',
				default: username,
				readOnly: true
			},
			oldPassword: {
				type: 'string',
				title: '原密码',
				placeholder: '请输入原密码',
				widget: 'password',
				rules: [{ required: true, min: 6, message: '请输入原密码' }],
				props: {
					maxLength: 24,
					replace: passwordExp
				}
			},
			newPassword: {
				type: 'string',
				title: '新密码',
				placeholder: '请输入新密码',
				widget: 'password',
				rules: [
					{ required: true, message: '请输入新密码' },
					{
						validator: (_, value) => {
							let isError = true
							const setState = (obj: any) => {
								ref.current?.setValueByPath('passwordStrength', obj.passwordStrength === '' ? 0 : obj.passwordStrength)
								obj.passwordStrength === '' ? isError = false : isError = true
							}

							const passwordConfirm = ref.current?.getValueByPath('newPasswordConfirm')
							const oldPassword = ref.current?.getValueByPath('oldPassword')
							if (value?.length >= 8 && passwordConfirm) {
								if (value === passwordConfirm) {
									ref.current?.setErrorFields([
										{ name: 'newPasswordConfirm', errors: [] }
									])
								} else {
									ref.current?.setErrorFields([
										{
											name: 'newPasswordConfirm',
											errors: ['两次密码输入不一致，请重新输入']
										}
									])
								}
							}
							if(value && value === oldPassword){
								throw new Error('新密码不能与原密码相同')
							}
							if (value) {
								passwordStrengthValidator(value, setState)
							} else {
								setState({ passwordStrength: 0 })
							}
							return isError
						},
						// message: '两次密码输入不一致，请重新输入'
					}
				],
				props: {
					maxLength: 16,
					replace: newPasswordExp
				}
			},
			passwordStrength: {
				className: 'fr-field-password-strength',
				type: 'number',
				widget: 'passwordInspect',
				fieldCol: 24,
				default: 0,
				hidden: '{{formData.passwordStrength === 0}}'
			},
			newPasswordConfirm: {
				type: 'string',
				title: '密码确认',
				placeholder: '请密码确认',
				widget: 'password',
				rules: [
					{ required: true, message: '请再次输入新密码' },
					{
						validator: (_, value) => {
							const newPassword = ref.current?.getValueByPath('newPassword')
							const character = characterLevel(value)
							if (value && character < 3) {
								throw new Error('密码需包含大写字母、小写字母、标点符号、数字中至少3种')
							} else if (value && value?.length < 6) {
								throw new Error('请输入8-16位英文大小写字母、数字及标点符号')
							} else if (value && value !== newPassword) {
								throw new Error('两次密码输入不一致，请重新输入')
							} else {
								return true
							}
							// return !(value?.length >= 8 && newPassword !== value)
						},
						// message: '两次密码输入不一致，请重新输入'
					}
				],
				props: {
					maxLength: 16,
					replace: newPasswordExp
				}
			}
		}
	}
}

const savePhoneCodeSchame: (ref: RefObject<FormInstance>) => Schema = ref => {
	return {
		type: 'object',
		displayType: 'row',
		fieldCol: 19,
		properties: {
			mobile: {
				type: 'string',
				title: '手机号',
				placeholder: '请输入手机号',
				rules: [
					{
						validator: (_, value) => {
							const regexp = new RegExp(
								REG_EXP[1]
							)
							if (regexp.test(value)) {
								ref.current?.setErrorFields([{ name: 'mobile', error: [] }])
								return true
							} else {
								return false
							}
						},
						message: '请输入11位手机号'
					}
				],
				props: {
					allowClear: true,
					maxLength: 11,
					onInput: (e: ChangeEvent<HTMLInputElement>) => {
						e.target.value = e.target.value?.replace(/[^\d]/, '')
					}
				}
			},
			code: {
				type: 'string',
				title: '验证码',
				widget: 'verifyCode',
				rules: [{ required: true, min: 6, message: '请输入6位验证码' }],
				props: {
					phoneCodeKey: 'mobile',
					codeType: CODETYPE.BIND
				}
			}
		}
	}
}

const updatePhoneCodeSchema: (ref: RefObject<FormInstance>, mobile: string) => Schema = (ref, mobile) => {
	return {
		type: 'object',
		displayType: 'row',
		fieldCol: 19,
		properties: {
			mobile: {
				type: 'string',
				title: '原手机号',
				readOnly: true,
				default: mobile
			},
			code: {
				type: 'string',
				title: '验证码',
				widget: 'verifyCode',
				rules: [{ required: true, min: 6, message: '请输入6位验证码' }],
				props: {
					phoneCodeKey: 'mobile',
					codeType: CODETYPE.CHANGE
				}
			},
			newMobile: {
				type: 'string',
				title: '新手机号',
				placeholder: '请输入新手机号',
				rules: [
					{
						required: true,
						pattern: REG_EXP[1],
						message: ' 请输入11位新手机号'
					},
					{
						validator: (_, value) => {
							const { mobile } = ref.current?.getValues()
							return !(value?.length === 11 && mobile === value)
						},
						message: '新手机号与原手机号一致、无需修改'
					}
				],
				props: {
					allowClear: true,
					maxLength: 11,
					onInput: (e: ChangeEvent<HTMLInputElement>) => {
						e.target.value = e.target.value?.replace(/[^\d]/, '')
					}
				}
			}
		}
	}
}

export {
	POSITION,
	PASSWORD_STRENGTH,
	DRAWER_TITLE,
	passwordInspect,
	updatePasswordSchema,
	savePhoneCodeSchame,
	updatePhoneCodeSchema
}
