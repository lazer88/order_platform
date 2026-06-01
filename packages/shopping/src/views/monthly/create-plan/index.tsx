import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import { useEffect, useMemo, useState } from '@shared/deps/react'
import { BASE_PATH, toPath, stripPath } from '@/const'
import {
	Table,
	Space,
	Button,
	Form,
	Input,
	Descriptions,
	Popconfirm,
	Typography,
	message,
	Spin
} from '@shared/deps/antd'
import { ColumnsType } from '@shared/deps/antd'
import modules from './index.module.scss'
import { deepCopy, getDictDetails, showStringByLength } from '@/utils/common'
import { useMemoizedFn, useResetState, useSetState } from '@shared/deps/ahooks'

import { getMonthPlanPrompt, getMonthPlanSplitResult, monthPlanEdit, monthPlanSubmit, planForEdit } from '@/api/monthly'
import ScrollBar from 'react-custom-scrollbars'
import { FormDatas } from '@/views/order-center/order/detail/components/common'
import { baseColumns, planChooseGoodsColumn, planChooseGoodsSchema } from './const'
import { useSelector } from 'react-redux'
import { CounterState } from '@/store'
import TitleBar from '@/components/title-bar'
import SpinLoading from '@/components/spin-loading'
import NumberControl from '@/components/number-control'
import ComModal, { ConfirmProps } from '@/components/confirm-modal'
import { useBoolean } from '@/hooks'
import { ExclamationCircleOutlined, NumberOutlined } from '@ant-design/icons'
import { ObjectMapStructure } from '@/utils/dict.handler'
import ChooseModal from '@/components/choose-modal'
import { commoditySearchPageList } from '@/api/purchase-list'
import { getMallMonthPlanPrompt } from '@/api/home'
import dayjs from '@shared/deps/dayjs'

type DataType = {
	commodityId: number
	model: string
	code: string
	plannedQty?: number
	deliveryPeriod: number
	reason?: string
}

const dict = await getDictDetails('commodity_product_line_value,order_product_line', false, ObjectMapStructure)

export default function index() {
	const navigate: any = useNavigate()
	const [form] = Form.useForm()
	const [modalForm] = Form.useForm()
	const { state } = useLocation()
	const { user } = useSelector((store: { counter: CounterState }) => store.counter)

	const [baseData, setBaseData] = useSetState({
		create_user: user?.nickname,
		custom_name: user?.outletsName,
		supplierName: ''
	})
	const [loading, onLoading] = useBoolean()
	const [tableData, setTableData] = useState<DataType[]>([])
	const [id, setId] = useState<number | null>(null)
	const [showModal, onShowModal] = useBoolean()
	const [modalData, setModalData] = useState<Omit<ConfirmProps, 'visible'>>({
		title: '',
		description: '',
		onCancel: () => {}
	})
	const [prompt, setPrompt] = useState<string>()
	const [chooseModalData, setChooseModalData] = useSetState<{
		visible: boolean
		planMonth?: string
		productLine?: string
		orderMonthPlanId?: number
		excludeCommodityIdList?: number[]
		index?: number
	}>({
		visible: false,
		planMonth: undefined,
		productLine: undefined,
		orderMonthPlanId: undefined,
		excludeCommodityIdList: [],
		index: undefined
	})
	const [submitLoading, onSubmitLoading] = useBoolean()

	useEffect(() => {
		if (state) {
			state?.key && init(state?.key)
			state?.id && getDetailById(state?.id)
			setId(state?.id)
		}
		// init('A573DF0FD7954F9C8CBBF85DAA0A91FF')
	}, [])
	const newTableData = useMemo(() => {
		let data: any[] = deepCopy(tableData)
		data?.forEach((i: any) => {
			let num = 0 //选择几项
			let amountNum = 0 //选择几件
			i.num = i.commodityList.length || 0
			amountNum = i.commodityList?.reduce((acc: number, i: any) => acc + +i.plannedQty, 0)
			i.amountNum = amountNum
		})
		return data
	}, [tableData])

	const init = (key: string) => {
		onLoading.on()
		getMonthPlanSplitResult({ key })
			.then((res: any) => {
				const { code, data } = res
				if (code === '00000') {
					onLoading.off()
					setBaseData((res: any) => ({ ...res, supplierName: data.supplierName }))
					setTableData(data.splitLineList)
				}
			})
			.finally(() => {
				onLoading.off()
			})
	}
	const getDetailById = (id: number) => {
		onLoading.on()
		planForEdit(id)
			.then((res: any) => {
				const { code, data } = res
				if (code === '00000') {
					onLoading.off()
					setBaseData((res: any) => ({ ...res, supplierName: data.supplierName }))
					setTableData([data])
				}
			})
			.finally(() => {
				onLoading.off()
			})
	}

	const manageData = (data: any) => {
		const { submitResult, failType, failReason, failList, successList } = data
		if (submitResult) {
			navigate('/monthly/create-plan-submit', {
				state: {
					result: successList
				}
			})
		} else {
			const msgObj: { [key: number]: { description: string; warninText: string } } = {
				1: {
					description: '以下商品已下架',
					warninText: '提交失败，请检查！'
				},
				2: {
					description: '月计划规则已变，当前已不符合新规则',
					warninText: '提交失败，请重新确认!'
				},
				3: {
					description: failReason,
					warninText: '提交失败，请处理后再下计划!'
				},
				4: {
					description: '',
					warninText: '以下商品无法提交，请检查！'
				}
			}
			if (failType == 2 || failType == 3) {
				setModalData({
					title: '提交失败',
					onCancel: () => onShowModal.off(),
					description: '提交月计划',
					content: <>{msgObj[failType].description}</>,
					warningMsg: msgObj[failType].warninText,
					footer: [
						{
							key: 'submit',
							type: 'primary',
							onClick: () => {
								onShowModal.off()
								failType == 2 ? navigate('/', { state: { key: '6' } }) : navigate('/monthly')
							},
							btnText: '确定'
						}
					]
				})
			} else {
				setModalData({
					title: '提交失败',
					type: 'table',
					width: 800,
					description: '提交月计划',
					content: <>{msgObj[failType].description}</>,
					warningMsg: msgObj[failType].warninText,
					onCancel: () => onShowModal.off(),
					tableContent: (
						<Table
							columns={getFileColumns(failType)}
							dataSource={failList}
							rowKey={record => record.commodityId}
							pagination={false}
						></Table>
					),
					footer: [
						{
							key: 'submit',
							type: 'primary',
							onClick: () => {
								const data = deepCopy(tableData)
								data.forEach((list: any) => {
									list.commodityList.forEach((i: any) => {
										const matchingItem = failList.find(
											(item: any) => item.commodityId === i.commodityId
										)
										if (matchingItem) {
											i.reason = failType == 1 ? '已下架' : matchingItem.reason
										}
									})
								})
								setTableData(data)
								onShowModal.off()
							},
							btnText: '确定'
						}
					]
				})
			}
			onShowModal.on()
		}
	}
	const beautyArr = () => {
		let data = deepCopy(tableData)
		data?.forEach((item: any) => {
			item.commodityList.forEach((i: any) => {
				i.productLine = item.productLine
			})
		})
		return data
	}
	const submit = () => {
		onSubmitLoading.on()
		let obj = {
			customerName: user?.outletsName,
			planLineList: beautyArr()
		}
		if (id) {
			let objEdit = {
				id,
				customerName: user?.outletsName,
				commodityList: beautyArr()?.flatMap((item: any) => item.commodityList)
			}
			monthPlanEdit(objEdit)
				.then((res: any) => {
					const { code, data } = res
					if (code === '00000') {
						manageData(data)
					}
				})
				.finally(() => {
					onSubmitLoading.off()
				})
		} else {
			monthPlanSubmit(obj)
				.then((res: any) => {
					const { code, data } = res
					if (code === '00000') {
						manageData(data)
					}
				})
				.finally(() => {
					onSubmitLoading.off()
				})
		}
	}

	// 删除商品
	const handleDel = (record: any, delKey: number, productLine: number) => {
		console.log('删除', record, delKey, productLine)
		let data = deepCopy(tableData)
		const targetSplitLine = data?.find((i: any) => i.productLine === productLine)
		let key: number = -1
		if (targetSplitLine) {
			key = data?.indexOf(targetSplitLine)
		}

		if (key !== -1 && data[key].commodityList.length === 1) {
			return message.error('最少保留一个商品！')
		}
		data[key].commodityList.splice(delKey, 1)

		setTableData(data)
	}
	const getFileColumns = (type: number) => {
		const fileColumns = [
			{
				title: '序号',
				dataIndex: 'id',
				width: 80,
				render: (text: string, record: any, index: number) => <>{index + 1}</>
			},
			{
				title: '产品线',
				dataIndex: 'productLine',
				render: (text: string, record: any) => <>{dict?.commodity_product_line_value[text]} </>
			},
			{
				title: '型号',
				dataIndex: 'model'
			},
			{
				title: '商品编码',
				dataIndex: 'code'
			},
			...(type == 4
				? [
						{
							title: '原因',
							dataIndex: 'reason'
						}
				  ]
				: [])
		]
		return fileColumns
	}
	const getTabColumns = (productLine: number) => {
		const tabColumns = [
			{
				title: '序号',
				dataIndex: 'id',
				width: 80,
				render: (text: string, record: DataType, index: number) => <>{index + 1}</>
			},
			{
				title: '操作',
				dataIndex: 'operation',
				render: (text: string, record: DataType, index: number) => (
					<Space size={16}>
						<Popconfirm title="请确认是否删除?" onConfirm={() => handleDel(record, index, productLine)}>
							<Typography.Link type="danger">删除</Typography.Link>
						</Popconfirm>
					</Space>
				)
			},
			{
				title: '商品型号',
				dataIndex: 'model',
				render: (text: number, record: DataType) => (
					<>
						<div>{text}</div>
						{record?.reason && (
							<div style={{ color: 'red' }}>
								<ExclamationCircleOutlined />
								{record?.reason}
							</div>
						)}
					</>
				)
			},
			{
				title: '商品编码',
				dataIndex: 'code',
				render: (v: string) => v || '--'
			},
			{
				title: '计划数量',
				dataIndex: 'plannedQty',
				render: (text: string, record: DataType, index: number) => (
					<Form.Item
						name={[productLine, record.commodityId, 'plannedQty']}
						initialValue={text}
						// rules={[
						// 	{
						// 		required: true,
						// 		validator: async (rule, value) => {
						// 			if (!value) {
						// 				throw new Error('请输入计划数量')
						// 			}
						// 			if (value > record.commodityId) {
						// 				throw new Error('不能超过可下单数量')
						// 			}
						// 		}
						// 	},
						// 	{
						// 		validator: async (rule, value) => {
						// 			if (value && /[^0-9]/.test(value)) {
						// 				throw new Error('请输入数字')
						// 			} else if (value && +value == 0) {
						// 				throw new Error('最低数量不能小于1')
						// 			}
						// 		}
						// 	}
						// ]}
					>
						<NumberControl
							type="list"
							value={record.plannedQty}
							onChange={(num: number) => {
								const data = deepCopy(tableData)
								const targetSplitLine = data?.find((i: any) => i.productLine === productLine)

								if (targetSplitLine) {
									targetSplitLine.commodityList?.forEach((i: any) => {
										if (i.commodityId === record.commodityId) {
											i.plannedQty = num
										}
									})
								}

								setTableData(data)
							}}
						/>
					</Form.Item>
				)
			},
			{
				title: '供货期(天)',
				dataIndex: 'deliveryPeriod',
				render: (text: number, record: DataType) => <>{text ? text : 0}</>
			}
		]
		return tabColumns
	}
	const getAmount = (type: string) => {
		let num = 0
		let amountNum = 0
		num = newTableData?.reduce((acc: number, i: any) => acc + i.num, 0)
		amountNum = newTableData?.reduce((acc: number, i: any) => acc + i.amountNum, 0)
		if (type == 'num') {
			return num
		} else {
			return amountNum
		}
	}

	/** 选择商品逻辑 */
	const handleSelectModalGoods = useMemoizedFn(goodsData => {
		const formData = modalForm.getFieldsValue()

		const goodsList = goodsData.map((i: any) => {
			return {
				code: i.commodityCode,
				commodityId: i.commodityId,
				deliveryPeriod: i.deliveryPeriod,
				model: i.commodityModel,
				plannedQty: formData[i.commodityId]?.adjustQty
			}
		})

		const newTableData = deepCopy(tableData)
		const idx = chooseModalData.index
		if (idx !== undefined) {
			newTableData[idx].commodityList?.push(...goodsList)
			setTableData(newTableData)
		}
		handleCloseChooseModal()
	})

	const handleCloseChooseModal = useMemoizedFn(() => {
		setChooseModalData({
			visible: false,
			index: undefined,
			excludeCommodityIdList: [],
			planMonth: undefined,
			orderMonthPlanId: undefined
		})
		setPrompt(undefined)
		form.resetFields()
	})

	const handleClickAddGoods = useMemoizedFn((item: any, index: number) => {
		const excludeIds = item.commodityList?.map((i: any) => i.commodityId) ?? []
		setChooseModalData({
			visible: true,
			planMonth: `${item.planMonthStr}-01 00:00:00`,
			productLine: item.productLine,
			orderMonthPlanId: id ?? undefined,
			excludeCommodityIdList: excludeIds,
			index
		})
		_checkMonthPlanPrompt(`${item.planMonthStr}-01`, item.productLine)
	})

	const _checkMonthPlanPrompt = useMemoizedFn(async (planMonth: string, productLine: number) => {
		const res = await getMonthPlanPrompt({
			planMonth,
			productLine,
			monthPlanId: id ?? undefined
		})
		if (res.data) {
			setPrompt(res.data)
		} else {
			setPrompt(undefined)
		}
	})

	return (
		<>
			<Spin spinning={loading}>
				<div className={modules['create-plan']}>
					<ScrollBar autoHide style={{ width: 'calc(100% - 10px)', height: 'calc(100vh - 208px)' }}>
						<div className={modules.orderType}>
							<span>月计划</span>
						</div>
						<FormDatas columns={baseColumns} datas={baseData} />
						{/* {loading && <SpinLoading />} */}
						{tableData?.map((item: any, index: number) => {
							return (
								<div className={modules.productList} key={index}>
									<div className={modules.header}>
										订单{index + 1}：
										{dict?.order_product_line ? dict?.order_product_line[item?.productLine] : ''}
									</div>
									<div style={{ padding: '16px 16px 0' }}>
										<Form form={form} component={false}>
											<TitleBar label="商品明细"></TitleBar>
											<Button
												type="primary"
												onClick={() => handleClickAddGoods(item, index)}
												className={modules['add-btn']}
											>
												添加商品
											</Button>
											<Table
												columns={getTabColumns(item.productLine)}
												rowKey={record => record.commodityId}
												dataSource={item.commodityList}
												pagination={false}
											/>
											<div className={modules.summarize}>
												<div className={modules.leftTex}>
													<div className={modules.item}>
														<span>计划月份：</span>
														<span className={modules.val}>{item.planMonthStr}</span>
													</div>
													<div style={{ marginLeft: '60px' }}>
														<span>计划版次：</span>
														<span className={modules.val}>{item.planEditionStr}</span>
													</div>
												</div>

												<div className={modules.rightData}>
													<div>
														已选择
														<span>{item.commodityList?.length ?? ''}</span>项
														<i style={{ marginRight: '8px' }}></i> 共
														<span>{newTableData[index]?.amountNum || ''}</span>件
													</div>
												</div>
											</div>
										</Form>
									</div>
								</div>
							)
						})}
					</ScrollBar>
				</div>

				<div className={modules['submit-box']}>
					<div className={modules['money-box']}>
						共 <span>{getAmount('num')}</span> 项 <i style={{ marginRight: '8px' }}></i>共
						<span>{getAmount('amountNum')}</span> 件
					</div>
					<Space>
						<Button style={{ width: '120px' }} onClick={() => navigate('/', { state: { key: '6' } })}>
							取消
						</Button>
						<Button type="primary" style={{ width: '120px' }} loading={submitLoading} onClick={submit}>
							提交
						</Button>
					</Space>
				</div>
				{showModal && <ComModal visible={showModal} {...modalData} />}
				<Form form={modalForm}>
					<ChooseModal
						keyName="commodityId"
						searchObj={{
							type: -4,
							planMonth: chooseModalData.planMonth,
							productLineValue: chooseModalData.productLine,
							excludeCommodityIdList: chooseModalData.excludeCommodityIdList,
							businessld: chooseModalData.orderMonthPlanId
						}}
						okButtonProps={
							prompt
								? {
										disabled: !!prompt
								  }
								: undefined
						}
						tableTitle={() => <div>下单月份：{dayjs(chooseModalData.planMonth).format('YYYY-MM')}</div>}
						warnMsg={prompt}
						visible={chooseModalData.visible}
						onClose={handleCloseChooseModal}
						onSubmit={handleSelectModalGoods}
						title="选择商品"
						type="checkbox"
						showReset
						schemaList={planChooseGoodsSchema}
						columns={planChooseGoodsColumn}
						getList={commoditySearchPageList}
					/>
				</Form>
			</Spin>
		</>
	)
}
