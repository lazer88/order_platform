import React, { useMemo, useState } from 'react'
import modules from './index.module.scss'
import ChooseModal from '@/components/choose-modal'
import { useBoolean } from '@/hooks'
import { getColumns, schema } from './config'
import { Schema } from '@/components/form-render'
import type { FormInstance } from 'form-render'
import { opptyList, getOpptyAddressList } from '@/api/order/detail'
// import { productColumns } from '../../config'
import OverLine from '@/components/overLine'
import { CloseCircleOutlined, CloseOutlined, ExclamationCircleOutlined } from '@ant-design/icons'
import MyModal, { ModuleProps } from '../../../components/my-modal'
import { useMemoizedFn, useSetState } from 'ahooks'
import type { FormInstance as AntdFormInstance } from 'antd/lib/form'
import { deepCopy } from '@/utils/common'
import { TProduct } from '../../interface'

type Props = {
	addons: {
		dataPath: string
	} & FormInstance
	schema: Schema
	dict: Record<string, any>
	productLine: number
	chooseBtnShow: boolean
	orderType: number //1=>标准订单 2=>非标订单 3=>月计划订单
	isFromConsult: boolean //是否咨询单下单
	FormIndex: number
	value: any
	setAddressList: React.Dispatch<any>
}
export type TProject = {
	opptyInfoId: any
	opptyInfoName: string
	name: string
	projectId: number
	projectCode: string
	id: number
	projectIsBid: boolean
	code?: string
}

const Index = (props: Props) => {
	console.log(props)
	let { productLine, chooseBtnShow, orderType, addons, isFromConsult, FormIndex, value, setAddressList } = props ?? {}
	const [visible, setVisible] = useBoolean(false)
	const [myModalConfig, setMyModalConfig] = useSetState<ModuleProps>({})

	const onSubmit = useMemoizedFn(async (e?: TProject) => {
		console.log(e)
		addons?.setValues({
			opptyInfo: e,
			projectId: e?.projectId,
			projectCode: e?.projectCode,
			projectIsBid: e?.projectIsBid,
			opptyInfoName: e?.name,
			bidFile: null,
			nonStandardFile: null,
			reportFile: null,
			drawingFile: null,
			testReport: null,
			reportContentSpecialRequest: null,
			// commodityList: addons.getValues()?.commodityList
		})
		// 如果是二类订单，需要获取项目地址
		if (orderType == 4 && e?.projectId) {

			let res: any = await getOpptyAddressList(e?.projectId)
			console.log(res, addons)
			let options = res.data.map((v: any, index: number) => ({
				...v,
				value: v.detailAdress,
				label: v.provinceName + v.cityName + v.downtownName + v.detailAdress
			}))
			addons?.setSchemaByPath('address', {
				props: {
					options
				}
			})
			setAddressList({
				addressList: options
			})
			if (res.data?.length) {
				let arriveAddress = addons.getValueByPath('arriveAddress')
				addons?.setValues({
					address: res.data[0]?.detailAdress,
					arriveAddress: arriveAddress?.detail ? { ...arriveAddress } : { code: arriveAddress?.code, detail: res.data[0]?.detailAdress }
				})

			} else {
				addons?.setValues({
					address: undefined,
				})
			}
		}
		//重新赋值一遍商品明细列表
		// props?.addons?.setValues()
	})
	//清理咨询单信息,再打开选择商机
	const toClearConsult = () => {
		const { goodsList }: { goodsList: TProduct[] } = addons.getValues()
		// let data: productColumns[] = deepCopy(tableData)
		// data = data?.map(v => {
		// 	if (v.productLine == productLine) {
		// 		v.commodityList?.map((item, index) => {
		// 			item.specialInquiryNumber = void 0
		// 			item.drawingFile = void 0
		// 			item.selectionReport = void 0
		// 			form.setFieldValue([productLine, index, 'specialInquiryNumber'], null)
		// 			form.setFieldValue([productLine, index, 'selectionReport'], null)
		// 			form.setFieldValue([productLine, index, 'drawingFile'], null)
		// 			return item
		// 		})
		// 	}
		// 	return v
		// })
		goodsList?.map((item, index) => {
			item.specialInquiryNumber = void 0
			item.drawingFile = void 0
			item.selectionReport = void 0
			return item
		})
		addons.setValueByPath('goodsList', goodsList)
		setMyModalConfig({ open: false })
		setVisible.on()
	}
	const handleChooseOppty = () => {
		// 如果是非标订单且不是期货咨询直接下单，就先判断商品明细里面是否有特殊咨询单号（有则需要重置特殊单号和图纸和选型文件数据），有就先提示需要重新选择商品的咨询单
		const { goodsList }: { goodsList: TProduct[] } = addons.getValues()
		if (orderType == 2) {
			let showModal = goodsList.findIndex(v => v.specialInquiryNumber) > -1 && !isFromConsult
			// 说明需要清理之前的咨询单数据
			if (showModal) {
				return setMyModalConfig({
					open: true,
					title: '提示',
					contTxt: {
						title: '咨询单信息变更',
						txt: (
							<span>
								<ExclamationCircleOutlined />
								当前项目信息变更后，需要重新选择商品的咨询单
							</span>
						)
					}
				})
			}
			setVisible.on()
		} else {
			setVisible.on()
		}
	}

	return (
		<div style={{ width: '100%' }}>
			<div className={`${modules.oppty} `} style={{ backgroundColor: chooseBtnShow ? '#ffffff' : '#f5f5f5' }}>
				<div
					className={modules['oppty-name']}
					style={{
						backgroundColor: chooseBtnShow ? '#edecf6' : '#f5f5f5',
						color: chooseBtnShow ? '#333' : '#b8b8b8'
					}}
				>
					<OverLine overLine={1}>{value?.name}</OverLine>
					{chooseBtnShow && value?.name ? (
						<CloseOutlined onClick={() => onSubmit()} style={{ margin: '0 5px', color: '#503FA6' }} />
					) : (
						<></>
					)}
				</div>

				{chooseBtnShow ? (
					<div className={modules.btn} onClick={handleChooseOppty}>
						选择
					</div>
				) : (
					<></>
				)}
			</div>
			<ChooseModal
				searchObj={{ listType: 1, projectStatusList: [4, 90, 93, 193] }}
				getList={opptyList}
				onClose={setVisible.off}
				onSubmit={onSubmit}
				visible={visible}
				title="选择商机"
				type="radio"
				columns={getColumns(props.dict)}
				schemaList={schema}
			></ChooseModal>
			<MyModal
				{...myModalConfig}
				onCancel={() => setMyModalConfig({ open: false })}
				onOk={() => toClearConsult()}
			></MyModal>
		</div>
	)
}
export default React.memo(Index)