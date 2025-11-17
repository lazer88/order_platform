import React, { RefObject } from '@shared/deps/react'
import { FormInstance, Schema } from '@/components/form-render'
// import { characterLevel, passwordExp, passwordStrengthValidator } from '@/views/login/config'
import { getCateNum } from '@/api/shopping-cart'
import store from '@/store'
import { setShoppingCartNum } from '@/store/features/counter'
import { characterLevel, passwordExp, newPasswordExp, passwordStrengthValidator } from '@shared/src/views/login/config'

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
								ref.current?.setValueByPath(
									'passwordStrength',
									obj.passwordStrength === '' ? 0 : obj.passwordStrength
								)
								obj.passwordStrength === '' ? (isError = false) : (isError = true)
							}

							const passwordConfirm = ref.current?.getValueByPath('newPasswordConfirm')
							const oldPassword = ref.current?.getValueByPath('oldPassword')
							if (value?.length >= 8 && passwordConfirm) {
								if (value === passwordConfirm) {
									ref.current?.setErrorFields([{ name: 'newPasswordConfirm', errors: [] }])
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
						}
						// message: '当前密码强度较弱，请输入数字、大小写字母或半角字符，两种类型或以上组合的8～16位新密码'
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
						}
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

// 更新购物车数量
const updateHeaderCartNum = () => {
	getCateNum().then((res: { data: any }) => {
		store.dispatch(setShoppingCartNum(res.data.total))
	})
}
export { updatePasswordSchema, passwordInspect, updateHeaderCartNum }
