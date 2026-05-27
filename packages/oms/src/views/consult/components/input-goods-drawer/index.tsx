import CompDrawer from '@/components/drawer-view'
import { useMemoizedFn } from '@shared/deps/ahooks'
import { Button, Form, Table, message } from '@shared/deps/antd'
import { FC, useEffect, useState } from '@shared/deps/react'
import { INPUT_GOODS_FORM_LIST_KEY, inputDrawerColumns } from './config'
import modules from './index.module.scss'
import { PlusOutlined } from '@/assets/images/icons'
import { createCommodityManual, editCommodityManual, getCommodityManualDetail } from '@/api/commodity'
import { IResponseData } from '@/interface/api'
import CompConfirmModal, { ConfirmProps } from '@/components/confirm-modal'
import { useBoolean } from '@/hooks'
import ResultModal, { IProps } from '@/components/result-modal'
import { createForConsultOrder } from '@/api/consult/order'
import { updateCommodityInstockStatus, updateInstockStatus } from '@/api/consult/sku-consult'
import { DictHandler, FilterByName } from '@/utils/common'
import { STRUCTURE } from '@/utils/dict.handler'

interface IDrawersProps {
	open: boolean
	onClose?: (refresh?: boolean) => void
	cateOptions?: any
	list: any[]
	type: string
	getPageList?: () => void
}
const dict = await DictHandler(`consult_commodity_unit,`, {
	structure: STRUCTURE.OBJECT_MAP
})
const InputGoodsDrawers: FC<IDrawersProps> = ({ open, onClose, cateOptions, list, type, getPageList }) => {
	const [form] = Form.useForm()

	const [modalData, setModalData] = useState<Omit<ConfirmProps, 'visible'>>({
		title: '',
		description: '',
		onCancel: () => {}
	})

	const [resultData, setResultData] = useState<Omit<IProps, 'visible' | 'onOk'>>({
		tableColumns: [],
		single: true
	})

	const [showResult, setShowResult] = useState(false)

	const [confirmModalVisible, confirmModal] = useBoolean()
	const [tableData, setTableData] = useState<any>([])
	const handleClose = useMemoizedFn((refresh?: boolean) => {
		form.resetFields()
		onClose?.(refresh)
	})
	useEffect(() => {
		if (list) {
			// setResultData({})
			console.log(list)

			setTableData(list?.map(v => ({ ...v, unit: v?.unit ? dict?.consult_commodity_unit?.[v.unit] : void 0 })))
			form.setFieldValue(
				INPUT_GOODS_FORM_LIST_KEY,
				list?.map(v => ({ ...v, unit: v?.unit ? dict?.consult_commodity_unit?.[v.unit] || v?.unit : void 0 }))
			)
		}
	}, [list])

	const handleSubmit = useMemoizedFn(async () => {
		const values = await form.validateFields()
		console.log(values)

		const goodsList = values[INPUT_GOODS_FORM_LIST_KEY]
		const sendList = goodsList.map((i: any) => {
			const data: any = {
				deliveryPeriod: i.deliveryPeriod,
				consultationCode: i.consultationCode,
				commodityModel: i.commodityModel,
				commodityCode: i?.commodityCode,
				categoryType: i.categoryType, // 自定义还是选择类目
				categoryId: i.categoryId,
				productType: i?.productType,
				purchaseCode: i?.purchaseCode,
				consultType: i?.consultType,
				consultId: i?.consultId,
				unit: i.unit
			}
			return data
		})
		let res: IResponseData<any>
		res = await createForConsultOrder({ detailList: sendList })
		console.log(res)
		updateStock()
		if (!res.data.resultFlag) {
			setResultData({
				tableColumns: [
					{
						title: '类目',
						dataIndex: 'categoryNamePath',
						render: (v: any) => v ?? '--'
					},
					{
						title: '商品型号',
						dataIndex: 'commodityModel'
					},
					{
						title: '失败原因',
						dataIndex: 'failureReason'
					}
				],
				title: '批量操作结果',
				single: true,
				failList: res.data.commodityFailList,
				description: '以下商品无法提交，',
				contentTitle: '提交商品',
				warnMsg: '操作失败，请检查！'
			})
			setShowResult(true)
		} else {
			message.success('手工录入商品提交成功')
			handleClose(true)
			getPageList && getPageList()
		}
	})
	const updateStock = async () => {
		let params = FilterByName(
			list?.map(v => ({ id: v.consultId, itemId: v.itemId })),
			'id'
		)
		if(type === 'futures') {
			await updateCommodityInstockStatus(params)
		} else {
			await updateInstockStatus(params)
		}
	}

	const _showFailModal = (msg: string) => {
		setModalData({
			title: `操作失败`,
			onCancel: () => confirmModal.off(),
			description: '提交商品',
			content: <>{msg}</>,
			warningMsg: `操作失败，请检查！`,
			footer: [
				{
					key: 'submit',
					type: 'primary',
					onClick: () => confirmModal.off(),
					btnText: '确定'
				}
			]
		})
		confirmModal.on()
		handleClose?.(false)
	}

	return (
		<>
			<CompDrawer
				width={1264}
				footer={[
					{
						label: '取消',
						type: 'default',
						onClick: handleClose
					},
					{
						label: '确定',
						onClick: handleSubmit
					}
				]}
				title={'手工录入商品'}
				onClose={handleClose}
				open={open}
			>
				<Form form={form}>
					<Form.List name={INPUT_GOODS_FORM_LIST_KEY}>
						{(fields, { add, remove }) => {
							// const fieldsData = form.getFieldValue(INPUT_GOODS_FORM_LIST_KEY)
							return (
								<>
									{/* <Button
										icon={<PlusOutlined />}
										className={modules['drawer-btn']}
										type="primary"
										onClick={() => {
											add({
												key: Math.random()
											})
											setLineLength(len => len + 1)
										}}
									>
										新增行
									</Button> */}
									<Table
										rowKey={record => record.key}
										pagination={false}
										dataSource={tableData}
										columns={inputDrawerColumns({
											delFn: (key: any) => {
												console.log(key, tableData)
												// setTableData(data=>{
												// 	data.
												// })
												if (tableData?.length === 1) {
													message.warning('最少保留一个')
													return
												}
												let data = tableData.filter((v: any, index: number) => index !== key)
												setTableData(data)
												remove(key)
											},
											type,
											form,
											cateOptions
										})}
									/>
								</>
							)
						}}
					</Form.List>
				</Form>
			</CompDrawer>
			{confirmModalVisible && <CompConfirmModal visible={confirmModalVisible} {...modalData} />}
			<ResultModal visible={showResult} {...resultData} onOk={() => setShowResult(false)} />
		</>
	)
}

export default InputGoodsDrawers
