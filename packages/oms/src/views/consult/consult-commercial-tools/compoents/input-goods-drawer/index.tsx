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
import { updateCommodityInstockStatus } from '@/api/consult/commercial-tool'

interface IDrawersProps {
	open: boolean
	onClose?: (refresh?: boolean, noClose?: boolean) => void
	cateOptions?: any
	list: any[]
	type: string
}

const InputGoodsDrawers: FC<IDrawersProps> = ({ open, onClose, cateOptions, list, type }) => {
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
	const handleClose = useMemoizedFn((refresh?: boolean, noClose?: boolean) => {
		form.resetFields()
		onClose?.(refresh, noClose)
	})
	useEffect(() => {
		if (list) {
			// setResultData({})
			console.log(list)

			setTableData(list)
			form.setFieldValue(INPUT_GOODS_FORM_LIST_KEY, list)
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
		// 无论成功与否都调用入库接口
		const updateList: { id: number; itemId: number }[] = goodsList?.map((i: { consultCommercialToolId: number; consultCommercialToolItemId: number }) => {
			return {
				id: i?.consultCommercialToolId,
				itemId: i?.consultCommercialToolItemId
			}
		})
		const uniqueArr: { id: number; itemId: number }[] = Array.from(
			new Map(
				updateList.map((item: { id: number; itemId: number }) => [`${item.id}-${item.itemId}`, item])
			).values()
		)
		await updateStock(uniqueArr)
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
		}
	})

	const updateStock = async (uniqueArr: { id: number; itemId: number }[]) => {
		let res = await updateCommodityInstockStatus(uniqueArr)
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
						onClick: () => handleClose(false)
					},
					{
						label: '确定',
						onClick: handleSubmit
					}
				]}
				title={'手工录入商品'}
				onClose={() => handleClose(false)}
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
			<ResultModal visible={showResult} {...resultData} onOk={() => {
				setShowResult(false)
				// 失败后要调用入库接口，还要请求列表数据刷新按钮状态，但是不关闭弹窗
				handleClose(true, true)
			}} />
		</>
	)
}

export default InputGoodsDrawers
