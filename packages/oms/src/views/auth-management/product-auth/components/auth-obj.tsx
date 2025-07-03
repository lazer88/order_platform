import React, { useEffect, useState } from '@shared/deps/react'
import { Button, Radio, RadioChangeEvent, Tooltip } from '@shared/deps/antd'
import { PlusOutlined, CloseOutlined } from '@ant-design/icons'
import type { DrawerFormState } from '../index'
import { WidgetProps } from '@shared/deps/form-render'
import { useSetState } from '@shared/deps/ahooks'
import modules from './authobj.module.scss'
import { getDictInfo, showStringByLength } from '@/utils'
import themeConfigToken from '@/const/theme-config-token'
import { ObjectMapStructure } from '@/utils/dict.handler'

const dict = await getDictInfo('tool_authorization_object_type,', false, ObjectMapStructure)
type ObjType = { id?: number; label?: string; objectId?: number; objectName?: string }
export default function authProductView(props: WidgetProps) {
	const [delIds, setDelIds] = useState<{ id?: number; label?: string; objectId?: number; objectName?: string }[]>([])
	const [delOrgIds, setDelOrgIds] = useState<
		{ id?: number; label?: string; objectId?: number; objectName?: string }[]
	>([])
	const onChange = (e: RadioChangeEvent) => {
		props.addons.setValueByPath(props.addons.dataPath, {
			...props.value,
			type: e.target.value
		})
		props?.addons.removeErrorField(props.addons.dataPath)
	}
	const addOrgFn = () => {
		console.log('添加组织', props)
		// props?.addons.setValueByPath(props.addons.dataPath, {
		// 	...props.value,
		// 	orgList: [...props.value.orgList, { name: '啊啊啊', id: 1 }]
		// })
		// props?.addons.validateFields()
		props.setAddTeamVisible({ open: true, delOrgIds })
		// setAuth_obj({ orgList: [{ name: '啊啊啊', id: 1 }] })
	}
	const addAccount = () => {
		console.log('添加账号', props)
		props.setAddUserVisible({ open: true, delIds })

		// props?.addons.setValueByPath(props.addons.dataPath, {
		// 	...props.value,
		// 	userList: [...props.value.userList, { name: '啊啊2啊', id: 1 }]
		// })
		// props?.addons.validateFields()
	}
	// 删除组织
	const delOrgItem = (key: number, val: ObjType) => {
		console.log(val)
		let arr = [...delOrgIds]
		setDelOrgIds([...arr, val])
		let data = props.value
		data.orgList.splice(key, 1)
		props?.addons.setValueByPath(props.addons.dataPath, {
			...props.value,
			orgList: data.orgList
		})
		props?.addons.validateFields()
	}
	// 删除账号
	const delUserItem = (key: number, val: ObjType) => {
		let arr = [...delIds]
		setDelIds([...arr, val])
		let data = props.value
		console.log(key, val)
		data.userList.splice(key, 1)
		props?.addons.setValueByPath(props.addons.dataPath, {
			...props.value,
			userList: data.userList
		})
		props?.addons.validateFields()
	}
	return (
		<div style={{ width: '517px' }}>
			<Radio.Group onChange={onChange} value={props.value?.type} disabled={props.value?.disabled}>
				{dict.map?.tool_authorization_object_type.map((item: { value: string; label: string }) => {
					return (
						<Radio key={item.value} value={item.value}>
							{item.label}
						</Radio>
					)
				})}
			</Radio.Group>
			{props.value?.type == 1 ? (
				<div className={modules['auth-box']}>
					{props.value?.orgList?.map((v: { label: string }, key: number) => {
						return (
							<div
								key={key}
								className={modules['auth-item']}
								style={{
									backgroundColor: props.value?.disabled ? '#e5e2f2' : themeConfigToken.colorPrimary,
									color: props.value?.disabled ? '#333' : '#fff'
								}}
							>
								<i>{showStringByLength(v.label, 10)}</i>
								{props.value?.disabled ? (
									<></>
								) : (
									<CloseOutlined
										style={{ cursor: 'pointer', width: '18px' }}
										onClick={() => delOrgItem(key, v)}
									/>
								)}
							</div>
						)
					})}
					{props.value?.disabled ? (
						<></>
					) : (
						<Button
							size="small"
							style={{ backgroundColor: '#edecf6', marginBottom: '12px' }}
							onClick={addOrgFn}
							disabled={props.value?.disabled}
						>
							<PlusOutlined /> 添加
						</Button>
					)}
				</div>
			) : (
				<></>
			)}
			{props.value?.type == 2 ? (
				<div className={modules['auth-box']}>
					{props.value?.userList?.map((v: { label: string }, key: number) => {
						return (
							<div
								key={key}
								className={modules['auth-item']}
								style={{
									backgroundColor: props.value?.disabled ? '#e5e2f2' : themeConfigToken.colorPrimary,
									color: props.value?.disabled ? '#333' : '#fff'
								}}
							>
								<i>{showStringByLength(v.label, 5)}</i>
								{props.value?.disabled ? (
									<></>
								) : (
									<CloseOutlined style={{ cursor: 'pointer' }} onClick={() => delUserItem(key, v)} />
								)}
							</div>
						)
					})}
					{props.value?.disabled ? (
						<></>
					) : (
						<Button
							size="small"
							style={{ backgroundColor: '#edecf6', marginBottom: '12px' }}
							onClick={addAccount}
							disabled={props.value?.disabled}
						>
							<PlusOutlined /> 添加
						</Button>
					)}
				</div>
			) : (
				<></>
			)}
		</div>
	)
}
