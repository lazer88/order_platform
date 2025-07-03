import DrawerView from '@/components/drawer'
import { useBoolean } from '@/hooks'
import { useSetState } from '@shared/deps/ahooks'
import React, { Ref, useEffect, useImperativeHandle, useRef, useState } from '@shared/deps/react'
import { TDrawer } from '..'
import FormRender, { FormInstance } from '@/components/form-render'
import { CompanyProps, getSchema } from './config'
import my_address, { StreetInfo } from './my_address'
import { createStore, detailStore, editStore } from '@/api/auth-management'
import { IResponseData } from '@/interface/api'
import { getTreesFromUsageScenario } from '@/api/system/line-config'
import AuthModal, { ModalState } from '../../common-components/result-modal'
import { Spin, message } from '@shared/deps/antd'
import store from '@/store'
import { OptionType } from '@/store/features/counter'
import { getFourLevelAddress } from '@/api/request'
import style from '../index.module.scss'
import lodash from '@shared/deps/lodash'
type IProps = {
	drawerObj: TDrawer
	setDrawerObj: any
	getList: Function
}
type TParams = {
	areaCode: number
	areaName: string
	cityCode: number
	cityName: string
	consigneeName: string
	consigneePhoneNumber: string
	detailedAddress: string
	id?: number | undefined
	outletsId: number
	provinceCode: number
	provinceName: string
	townCode: number
	townName: string
	warehouseCode: string
	warehouseName: string
}
interface TData extends Partial<TParams> {
	salesCompanyResponseVOS: {
		outletsName: any
		outletsId: number
	}[]
}

export default function index(props: IProps) {
	const { administrativeCode } = store.getState().counter
	const [companyOptions, setCompanyOptions] = useState<CompanyProps[]>([])
	const formRef = useRef<FormInstance>(null)
	const [modal_obj, setModal_obj] = useSetState<ModalState>({
		title: '操作失败',
		open: false,
		loading: false,
		contTxt: undefined
	})
	const { drawerObj, setDrawerObj, getList } = props
	const drawerRef = useRef<HTMLDivElement>(null)
	useEffect(() => {
		if (!formRef.current) return
		// 弹窗打开就设置地址和公司的选项
		if (drawerObj.open) {
			console.log(administrativeCode, drawerObj)

			getCompanyOptions()
			formRef.current?.setSchemaByPath?.('address', {
				props: {
					myOptions: administrativeCode?.options
				}
			})
		}
		if (drawerObj.open && drawerObj.type === 2) {
			getDetail(drawerObj.editId!)
		} else if (!drawerObj.open) {
			formRef.current?.resetFields()
		}
	}, [drawerObj.open, formRef])
	const getDetail = async (id: number) => {
		let { data }: any = await detailStore({ id })

		editAddressOption(data)
	}
	const getCompanyOptions = async () => {
		if (!companyOptions?.length) {
			let res: IResponseData<any> = await getTreesFromUsageScenario({ rangeType: 1 })
			setCompanyOptions(res.data)
		} 
	}
	const submit = () => {
		formRef.current?.validateFields().then(res => {
			const { whole } = administrativeCode ?? {}
			const { address, authCompany, ...value } = res
			const [provinceCode, cityCode, areaCode, townCode] = address?.code?.map(lodash.toString) ?? []
			let params = {
				provinceCode,
				provinceName: whole?.[provinceCode] ?? '',
				cityCode,
				cityName: whole?.[cityCode] ?? '',
				areaCode,
				areaName: whole?.[areaCode] ?? '',
				townCode,
				townName: StreetInfo[areaCode]?.find(col => col.value?.toString() === townCode)?.label ?? '',
				detailedAddress: address?.detail,
				outletsId: authCompany?.map((v: { value: number }) => v.value),
				...value
			}
			if (drawerObj.type === 1) {
				toCreatedStore(params)
			} else {
				toEditStore(params)
			}
		})
	}
	//新增仓库
	const toCreatedStore = async (params: TParams) => {
		try {
			let res: any = await createStore(params)
			message.success('新增成功')
			getList()
			setDrawerObj({ open: false })
			console.log(res)
		} catch (error: any) {
			console.log(error)
			setModal_obj({
				open: true,
				closeButtonProps: { show: false },
				onOk: () => {
					setModal_obj({ open: false })
				},
				contTxt: { title: '配置提交失败', txt: error?.response?.data?.msg, warn: '不能提交配置，请检查！' }
			})
		}
	}
	// 修改仓库
	const toEditStore = async (params: TParams) => {
		try {
			let res = await editStore({ ...params, id: drawerObj.editId })
			console.log(res)
			setDrawerObj({ open: false })
			message.success('修改成功')
			getList()
		} catch (error: any) {
			console.log(error)
			setModal_obj({
				open: true,
				closeButtonProps: { show: false },
				onOk: () => {
					setModal_obj({ open: false })
				},
				contTxt: { title: '配置提交失败', txt: error?.response?.data?.msg, warn: '不能提交配置，请检查！' }
			})
		}
	}

	const editAddressOption = async (data: TData) => {
		let obj = {
			warehouseName: data.warehouseName,
			warehouseCode: data.warehouseCode,
			address: {
				code: [Number(data.provinceCode), Number(data.cityCode), Number(data.areaCode), Number(data.townCode)],
				selectOptions: [data.provinceName, data.cityName, data.areaName, data.townName],
				detail: data.detailedAddress
			},
			consigneeName: data.consigneeName,
			consigneePhoneNumber: data.consigneePhoneNumber,
			authCompany: data.salesCompanyResponseVOS.map(v => ({ name: v.outletsName, value: v.outletsId }))
		}
		// let { data: e } = await getFourLevelAddress(data.areaCode!)
		// console.log('操作', e, formRef)
		// let options: OptionType[] | undefined = JSON.parse(JSON.stringify(administrativeCode?.options))
		// const newArr = e?.map((v: { code: string | number; name: string; parentCode: any }) => {
		// 	return {
		// 		label: v.name,
		// 		value: v.code,
		// 		parentCode: v.parentCode,
		// 		children: []
		// 	}
		// })
		// let newOptions = options?.map(v => {
		// 	if (v.value == obj.address?.code[0]) {
		// 		v.children?.map(e => {
		// 			if (e.value == obj.address?.code[1]) {
		// 				e.children?.map(val => {
		// 					if (val.value == obj.address?.code[2]) {
		// 						val.children = newArr
		// 					}
		// 					return val
		// 				})
		// 			}
		// 			return e
		// 		})
		// 	}
		// 	return v
		// })

		// let addressSchema = formRef.current?.getSchemaByPath('address')
		// formRef.current?.setSchemaByPath?.('address', {
		// 	...addressSchema,
		// 	props: {
		// 		...addressSchema.props,
		// 		myOptions: newOptions
		// 	}
		// })
		setDrawerObj({ loading: false })
		formRef.current?.setValues({ ...obj })
	}

	return (
		<>
			<DrawerView
				ref={drawerRef}
				title={drawerObj.title}
				open={drawerObj.open}
				onClose={() => setDrawerObj({ open: false })}
				onOk={submit}
				okButtonProps={{
					value: drawerObj.type == 2 ? '修改' : '新增',
					show: drawerObj.type !== 3,
					loading: drawerObj.loading
				}}
				closeButtonProps={{
					value: drawerObj.type == 3 ? '关闭' : '取消',
					ghost: drawerObj.type == 3 ? false : true
				}}
				width={720}
			>
				{/* {drawerObj.open && ( */}
				<Spin spinning={drawerObj.loading}>
					<FormRender
						className={style.form_render}
						ref={formRef}
						schema={getSchema(companyOptions)}
						widgets={{ my_address }}
					></FormRender>
				</Spin>
				{/* )} */}
			</DrawerView>
			<AuthModal
				onCancel={() => {
					setModal_obj({ open: false })
				}}
				closable
				width={360}
				footer={modal_obj.footer}
				{...modal_obj}
			>
				{modal_obj.children}
			</AuthModal>
		</>
	)
}
