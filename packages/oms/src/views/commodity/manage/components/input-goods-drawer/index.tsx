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

interface IDrawersProps {
	open: boolean
	id?: any
	onClose?: (refresh?: boolean) => void
	cateOptions?: any
}

const InputGoodsDrawers: FC<IDrawersProps> = ({ open, id, onClose, cateOptions }) => {
	const [form] = Form.useForm()

	const [modalData, setModalData] = useState<Omit<ConfirmProps, 'visible'>>({
		title: '',
		description: '',
		onCancel: () => {}
	})
	const [lineLength, setLineLength] = useState(0)

	const [resultData, setResultData] = useState<Omit<IProps, 'visible' | 'onOk'>>({
		tableColumns: [],
		single: true
	})

	const [showResult, setShowResult] = useState(false)

	const [confirmModalVisible, confirmModal] = useBoolean()

	const handleClose = useMemoizedFn((refresh?: boolean) => {
		form.resetFields()
		setLineLength(0)
		onClose?.(refresh)
	})

	const getManualDetail = useMemoizedFn(async id => {
		const res = await getCommodityManualDetail(id)
		if (res.data) {
			const values = res.data.commodityManualEntryDetailVOList.map(i => {
				return {
					isInput: i.categoryType === 2,
					deliveryPeriod: i.deliveryPeriod,
					consultationItemCode: i.consultationItemCode,
					commodityModel: i.commodityModel,
					commodityCode: i.commodityCode,
					category: i.categoryVO.pathIdList,
                    id: i.manualEntryDetailId,
                    unit: i.unit,
					categoryNamePath: i.categoryVO.pathName
				}
			})
			setLineLength(values.length)
			form.setFieldValue(INPUT_GOODS_FORM_LIST_KEY, values)
		}
	})

	useEffect(() => {
		if (id) {
			getManualDetail(id)
		}
	}, [id])

	const handleSubmit = useMemoizedFn(async () => {
		const values = await form.validateFields()
		const goodsList = values[INPUT_GOODS_FORM_LIST_KEY]
		const sendList = goodsList.map((i: any) => {
			const data: any = {
				deliveryPeriod: i.deliveryPeriod,
				consultationItemCode: i.consultationItemCode,
                commodityModel: i.commodityModel,
                commodityCode: i.commodityCode,
                unit: i.unit,
				categoryType: i.isInput ? '2' : '1' // 自定义还是选择类目
			}
			if (i.id) {
				data.id = i.id
			}
			if (i.isInput) {
				data.categoryNamePath = i.categoryNamePath
			} else {
				// 选择最后一项
				data.categoryId = i.category?.[i.category?.length - 1]
			}
			return data
		})
		let res: IResponseData<any>
		try {
			if (id) {
				res = await editCommodityManual({
					detailList: sendList,
					id
				})
			} else {
				res = await createCommodityManual({
					detailList: sendList,
					id
				})
			}
			if (res.code === '00000') {
				if (!res.data?.resultFlag) {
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
					if (id) {
						message.success('录入编辑商品提交成功')
					} else {
						message.success('手工录入商品提交成功')
					}
                    handleClose(true)
				}
			} else {
				if (res.popupType === 2) {
					_showFailModal(res.msg)
				} else {
					message.error(`${res.msg}`)
				}
			}
		} catch (e: any) {
			if (e?.popupType === 2) {
				_showFailModal(e?.msg)
			}
		}
	})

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
				width={1364}
				footer={[
					{
						label: '取消',
						type: 'default',
						onClick: handleClose
					},
					{
						label: '确定',
						onClick: handleSubmit,
						disabled: lineLength === 0
					}
				]}
				title={id ? '录入编辑' : '手工录入商品'}
				onClose={handleClose}
				open={open}
			>
				<Form form={form}>
					<Form.List name={INPUT_GOODS_FORM_LIST_KEY}>
						{(fields, { add, remove }) => {
							const fieldsData = form.getFieldValue(INPUT_GOODS_FORM_LIST_KEY)
							return (
								<>
									<Button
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
									</Button>
									<Table
										rowKey={record => record.key}
										pagination={false}
										dataSource={fieldsData}
										columns={inputDrawerColumns({
											delFn: (key: any) => {
												setLineLength(len => len - 1)
												remove(key)
											},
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
