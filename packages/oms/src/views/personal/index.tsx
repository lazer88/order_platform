import React, { useEffect, useRef, useState } from '@shared/deps/react'
import { useLocation, useNavigate } from 'react-router-dom'
import { AxiosResponse } from 'axios'
import { useSelector } from 'react-redux'
import { StoreState } from '@/store'
import { closeLogin, updatePassword } from '@/api/login'
import { bindPhoneNumber, changeBindPhoneNumber, getUserDetail } from '@/api/personal'
import { useSetState, useUpdateEffect } from '@shared/deps/ahooks'
import { Spin, Tag, Button, message, notification } from '@shared/deps/antd'
import {
	POSITION,
	PASSWORD_STRENGTH,
	DRAWER_TITLE,
	passwordInspect,
	updatePasswordSchema,
	savePhoneCodeSchame,
	updatePhoneCodeSchema
} from './config'
import TitleBar from '@/components/title-bar'
import Drawer from '@/components/drawer-view'
import FormRender, { FormInstance } from '@/components/form-render'
import modules from './index.module.scss'
import { IResponseData } from '@/interface/api'
import { setEncrypt } from '../login/config'

const Index: React.FC = () => {
	const formRef = useRef<FormInstance>(null)
	const locations = useLocation() as { state: { setPassword: boolean } }
	const navigate = useNavigate()
	const { user } = useSelector((store: StoreState) => store.counter)
	const [state, setState] = useSetState({
		loading: true,
		title: 0,
		open: false,
		okButtonText: '确定',
		schema: {},
		submitLoading: false
	})

	// 用户信息
	const [userInfo, setUserInfo] = useState<Record<string, string>>({})

	// 修改密码
	const setPassword = () => {
		const schema = updatePasswordSchema(formRef, user.name ?? '')
		setState({ title: 1, open: true, schema })
	}

	// 绑定手机
	const setPhoneCode = () => {
		const schema = savePhoneCodeSchame(formRef)
		setState({ title: 2, open: true, schema })
	}

	// 换绑手机
	const setBindPhoneCode = () => {
		const schema = updatePhoneCodeSchema(formRef, userInfo.mobile)
		setState({ title: 3, open: true, okButtonText: '修改', schema })
	}

	// 关闭抽屉
	const onCloseDrawer = () => {
		formRef.current?.resetFields()
		setState({ open: false, okButtonText: '确定' })
	}

	// 提交信息
	const onSubmit = () => {
		const submitConfig: Record<string, (data: object) => Promise<IResponseData<any>>> = {
			1: (values: any) => {
				const { id } = user
				// 加密
				const { oldPassword, newPassword, newPasswordConfirm, ...obj } = values
				const params = {
					id,
					oldPassword: setEncrypt(oldPassword),
					newPassword: setEncrypt(newPassword),
					newPasswordConfirm: setEncrypt(newPasswordConfirm),
					updatePasswordType: 1,
					...obj
				}
				// const params = {
				// 	id,
				// 	...values
				// }
				return updatePassword(params)
			},
			2: values => {
				return bindPhoneNumber(values)
			},
			3: values => {
				return changeBindPhoneNumber(values)
			}
		}
		formRef.current
			?.validateFields()
			.then(values => {
				setState({ submitLoading: true })
				submitConfig[state.title]?.(values)
					.then(() => {
						if (state.title === 1) {
							notification.success({ message: '提示', description: '修改密码成功、3秒后自动退出系统' })
							setTimeout(() => {
								Object.keys(localStorage)
									.filter(key => /oms/.test(key) && key !== 'oms-device-key')
									.map(key => localStorage.removeItem(key))
								location.reload()
							}, 3000)
						} else {
							message.success(`${DRAWER_TITLE[state.title]}成功`)
						}
						// getUserInfo()
						onCloseDrawer()
					})
					.finally(() => {
						setState({ submitLoading: false })
					})
			})
			.catch(() => {})
	}

	// 获取用户信息
	const getUserInfo = () => {
		getUserDetail(user.id ?? 0)
			.then(({ data }) => {
				setUserInfo(data)
				onOpenUpdatePassword()
			})
			.finally(() => {
				setState({ loading: false })
			})
	}

	// 判断是否打开修改密码抽屉
	const onOpenUpdatePassword = () => {
		if (locations.state?.setPassword) {
			setPassword()
			navigate('')
		}
	}

	// 监听打开修改密码抽屉
	useUpdateEffect(onOpenUpdatePassword, [locations.state?.setPassword])

	// 初始化
	useEffect(getUserInfo, [])

	return (
		<Spin wrapperClassName={modules.personal} spinning={state.loading}>
			<TitleBar label="基本信息" />
			<div className="content-box user-info">
				<p className="avatar">{userInfo.nickname?.charAt(0).toUpperCase()}</p>
				<div className="info-text">
					<p>
						<label className="nickname">{userInfo.nickname}</label>
						<Tag color="processing">{POSITION[userInfo.position]}</Tag>
					</p>
					<p>
						<label className="user-info-label">账号</label>
						{userInfo.username}
					</p>
					<p>
						<label className="user-info-label">所属组织</label>
						{userInfo.orgTreeName}
					</p>
				</div>
			</div>
			<TitleBar label="安全设置" />
			<div className="content-box password">
				<p className="title">
					账号密码
					<Button type="link" onClick={setPassword}>
						更改
					</Button>
				</p>
				<div className="item-text">
					<span className="user-info-label">当前密码强度</span>
					<Tag color={PASSWORD_STRENGTH[userInfo.passwordStrength]?.color}>
						{PASSWORD_STRENGTH[userInfo.passwordStrength]?.value}
					</Tag>
				</div>
			</div>
			<div className="content-box password">
				<p className="title">
					密保手机
					{userInfo.mobile ? (
						<Button type="link" onClick={setBindPhoneCode}>
							更改
						</Button>
					) : (
						<Button type="link" onClick={setPhoneCode}>
							绑定
						</Button>
					)}
				</p>
				<div className="item-text">
					{userInfo.mobile ? (
						<>
							<span className="user-info-label">已绑定手机</span>
							<span>{userInfo.mobile}</span>
						</>
					) : (
						<>未绑定手机</>
					)}
				</div>
			</div>
			<Drawer
				title={DRAWER_TITLE[state.title]}
				open={state.open}
				footer={[
					{ label: '取消', type: 'primary', ghost: true, onClick: onCloseDrawer },
					{ label: state.okButtonText, type: 'primary', onClick: onSubmit }
				]}
				loading={state.submitLoading}
				onClose={onCloseDrawer}
				onDetermine={onSubmit}
			>
				<FormRender
					ref={formRef}
					className={modules.form}
					schema={state.schema}
					widgets={{ passwordInspect }}
				/>
			</Drawer>
		</Spin>
	)
}

export default Index
