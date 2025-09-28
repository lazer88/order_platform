import DrawerView from '@/components/drawer'
import { useBoolean } from '@/hooks'
import { useSetState } from '@shared/deps/ahooks'
import React, { Ref, useEffect, useImperativeHandle, useRef } from '@shared/deps/react'
import { TDrawer } from '..'
import FormRender, { FormInstance } from '@/components/form-render'
import { schema } from './config'
import my_address from './my_address'
import { warehouseConfigGetDetail, warehouseConfigSave, warehouseConfigUpdate } from '@/api/system/warehouse-config'
import { IResponseData } from '@/interface/api'
import { getTreesFromUsageScenario } from '@/api/system/line-config'
import { Button, Spin, message } from '@shared/deps/antd'
import ConfirmModal, { ConfirmProps } from "@/components/confirm-modal"
import { getFourLevelAddress } from '@/api/request'
import store from '@/store'
import { OptionType } from '@/store/features/counter'
import modules from '../index.module.scss'
type IProps = {
	drawerObj: TDrawer
	setDrawerObj: any
	getPage: Function
}

export default function index(props: IProps) {
	const formRef = useRef<FormInstance>(null)
	const { drawerObj, setDrawerObj, getPage } = props
	const drawerRef = useRef<HTMLDivElement>(null)
	const { administrativeCode } = store.getState().counter

	const [modalData, setModalData] = useSetState<ConfirmProps>({ visible: false, title: '', description: '' })

	const submit = () => {
		formRef.current?.validateFields().then(res => {
			let params = {
				areaCode: res?.address?.code[2]?.toString(),
				areaName: res?.address?.selectOptions[2],
				cityCode: res?.address?.code[1]?.toString(),
				cityName: res?.address?.selectOptions[1],
				consigneeName: res.consigneeName,
				consigneePhoneNumber: res.consigneePhoneNumber,
				detailedAddress: res?.address?.detail,
				outletsId: res?.authCompany,
				provinceCode: res?.address?.code[0]?.toString(),
				provinceName: res?.address?.selectOptions[0],
				townCode: res?.address?.code[3]?.toString(),
				townName: res?.address?.selectOptions[3],
				name: res?.name,
				warehouseCode: res?.warehouseCode
			}
			if (drawerObj.type === 1) {
				warehouseConfigSave(params).then(({ data }) => {
					message.success('新增成功')
					setDrawerObj({ open: false })
					getPage()
				}).catch((err) => {
					getCatchModal(err)
				})
			} else {
				warehouseConfigUpdate({ ...params, id: drawerObj.editId }).then(() => {
					message.success('编辑成功')
					setDrawerObj({ open: false })
					getPage()
				}).catch((err) => {
					getCatchModal(err)
				})
			}
		})
	}
	const getCompanyOptions = async () => {
		let res: IResponseData<any> = await getTreesFromUsageScenario({ rangeType: 1 })
		formRef.current?.setSchemaByPath?.('authCompany', {
			props: {
				treeData: res?.data
			}
		})
	}
	const getCatchModal = (err: { response: { data: { popupType: number, msg: string } } }) => {
		if (err?.response?.data?.popupType === 2) {
			setModalData({
				title: '操作失败',
				visible: true,
				description: '配置提交失败',
				width: 360,
				content: <div style={{ marginBottom: '8px' }}>{err?.response?.data?.msg}</div>,
				warningMsg: '不能提交配置，请检查！',
				footer: [
					<Button type="primary" onClick={() => setModalData({ visible: false })}>
						确定
					</Button>
				]
			})
		}
	}
	useEffect(() => {
		if (!formRef.current) return
		if (drawerObj.open) {
			getCompanyOptions()
			formRef.current?.setSchemaByPath?.('address', {
				props: {
					myOptions: administrativeCode?.options
				}
			})
		}
		if (drawerObj.open && drawerObj.type === 2 && formRef.current) {
			warehouseConfigGetDetail(drawerObj.editId ?? 0).then(({ data }) => {
				const editAddressOption = async () => {
					let obj = {
						name: data.name,
						warehouseCode: data.warehouseCode,
						address: {
							code: [Number(data.provinceCode), Number(data.cityCode), Number(data.areaCode), Number(data.townCode)],
							selectOptions: [data.provinceName, data.cityName, data.areaName, data.townName],
							detail: data.detailedAddress
						},
						consigneeName: data.consigneeName,
						consigneePhoneNumber: data.consigneePhoneNumber,
						authCompany: data.outletsId
					}
					let { data: e } = await getFourLevelAddress(data.areaCode!)
					let options: OptionType[] | undefined = JSON.parse(JSON.stringify(administrativeCode?.options))
					const newArr = e?.map((v: { code: string | number; name: string; parentCode: any }) => {
						return {
							label: v.name,
							value: v.code,
							parentCode: v.parentCode,
							children: []
						}
					})
					let newOptions = options?.map(v => {
						if (v.value == obj.address?.code[0]) {
							v.children?.map(e => {
								if (e.value == obj.address?.code[1]) {
									e.children?.map(val => {
										if (val.value == obj.address?.code[2]) {
											val.children = newArr
										}
										return val
									})
								}
								return e
							})
						}
						return v
					})

					formRef.current?.setSchemaByPath?.('address', {
						props: {
							myOptions: newOptions
						}
					})
					formRef.current?.setSchemaByPath?.('authCompany', {
						props: {
							treeDefaultExpandedKeys: [data.outletsId],
						}
					})
					setDrawerObj({ loading: false })
					formRef.current?.setValues({ ...obj })
				}
				editAddressOption()
			})
		} else if (!drawerObj.open) {
			formRef.current?.resetFields()
		}
	}, [drawerObj.open, formRef])
	return (
		<div className={modules['create']}>
			<DrawerView
				ref={drawerRef}
				title={drawerObj.type == 1 ? '新增' : '编辑'}
				open={drawerObj.open}
				onClose={() => setDrawerObj({ open: false })}
				onOk={submit}
				okButtonProps={{
					value: drawerObj.type == 1 ? '确定' : '保存',
					show: drawerObj.type !== 3,
					loading: drawerObj.loading
				}}
				closeButtonProps={{
					value: drawerObj.type == 3 ? '关闭' : '取消',
					ghost: drawerObj.type == 3 ? false : true
				}}
				width={550}
			>
				{drawerObj.open && (
					<Spin spinning={drawerObj.loading}>
						<FormRender style={{ marginRight: '4px' }} ref={formRef} colon={false} schema={schema} widgets={{ my_address }}></FormRender>
					</Spin>
				)}
			</DrawerView>
			<ConfirmModal {...modalData} onCancel={() => setModalData({ visible: false })} />
		</div>
	)
}
