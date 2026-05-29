import Icon, { ExclamationCircleOutlined } from '@ant-design/icons'
import { BASE_PATH, toPath, stripPath } from '@/const'
import { useResetState, useSetState } from '@shared/deps/ahooks'
import { Button, DatePicker, Form, Table } from '@shared/deps/antd'
import { useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import modules from './index.module.scss'
import { DatePickerProps, RangePickerProps } from '@shared/deps/antd'
import {
	getCommodityList,
	getMallMonthPlanConfig,
	getMallMonthPlanPrompt,
	monthPlanSplit,
	monthPlanSubmitCheck
} from '@/api/home'
import dayjs from '@shared/deps/dayjs'
import { useNavigate } from 'react-router-dom'
import ComModal, { ConfirmProps } from '@/components/confirm-modal'
import { useBoolean } from '@/hooks'
import { getDictDetails, toPrice } from '@/utils/common'
import NumberControl from '@/components/number-control'
import { ObjectStructure } from '@/utils/dict.handler'
import Template from '@/components/template'
import NoPermission from '@/components/no-permission'
import UploadModal from './upload-modal'
import ScrollBar from '@/components/scroll-bar'

const iconCustom = () => (
	<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
		<path
			fillRule="evenodd"
			clipRule="evenodd"
			d="M2 2.66456V13.3836V13.449C2 14.0377 2.41318 14.4919 2.92753 14.7522C3.23468 14.9273 3.5873 15.0137 3.94507 14.9982H12.3205C12.5314 15.0081 12.7422 14.9766 12.9408 14.9055C13.1394 14.8345 13.322 14.7253 13.478 14.5841C13.634 14.443 13.7604 14.2728 13.8499 14.0831C13.9395 13.8935 13.9905 13.6882 14 13.479V13.4165V5.03476V4.99978C13.9976 4.77904 13.946 4.56155 13.8491 4.36286C13.7521 4.16416 13.6121 3.98915 13.439 3.85034L10.8813 1.51237C10.8679 1.49872 10.8542 1.4853 10.8403 1.47212C10.6952 1.32933 10.5243 1.2147 10.3364 1.1343C10.1358 1.04846 9.91982 1.00338 9.70133 1.00172H9.68948L9.67771 1.00155H3.73985C3.70512 1.00006 3.67045 0.999647 3.63589 1.0003C3.43962 0.996528 3.24419 1.02847 3.05931 1.09467C2.86075 1.16577 2.67826 1.27499 2.52228 1.41608C2.3663 1.55718 2.23989 1.72739 2.15027 1.91698C2.06066 2.10656 2.00959 2.31181 2 2.52098V2.58224V2.66456ZM12.9734 13.9829C13.1038 13.8573 13.1954 13.699 13.2395 13.5265C13.2042 13.7053 13.1145 13.8702 12.9809 13.9981C12.8342 14.1385 12.6443 14.2249 12.4428 14.2444C12.6417 14.2143 12.8274 14.1235 12.9734 13.9829ZM3.11087 2.00544C3.23243 1.88909 3.38356 1.80978 3.5464 1.77483C3.38655 1.81702 3.23881 1.89928 3.11817 2.01542C2.99414 2.13483 2.90524 2.28381 2.85872 2.4464C2.89789 2.27947 2.9849 2.12601 3.11087 2.00544ZM3.80861 14.2363C3.39782 14.1715 2.91798 13.8575 2.8457 13.4925C2.94992 13.853 3.39095 14.1574 3.80861 14.2363ZM3.78128 1.90715C3.57655 1.91045 3.38074 1.99095 3.23352 2.13235C3.0863 2.27375 2.99867 2.46548 2.9884 2.66868V13.3342C2.9884 13.7178 3.57415 14.0924 4.0116 14.0924H12.3099C12.5146 14.0887 12.7103 14.008 12.8575 13.8665C13.0046 13.725 13.0923 13.5333 13.1027 13.33V5.03394C13.0956 4.93852 13.0663 4.84606 13.0169 4.76389C12.9676 4.68172 12.8997 4.6121 12.8186 4.56056L10.2709 2.17966C10.1057 2.03011 9.89843 1.93444 9.67689 1.90551L3.78128 1.90715ZM7.97438 11.4994C7.98291 11.4998 7.99148 11.5 8.00006 11.5C8.0086 11.5 8.01712 11.4998 8.02563 11.4994C8.03393 11.4998 8.04226 11.5 8.0506 11.5C8.12273 11.5001 8.19417 11.4859 8.2608 11.4582C8.32743 11.4306 8.38794 11.39 8.43884 11.3389L10.3501 9.42789C10.4484 9.3237 10.5021 9.18529 10.5 9.04208C10.4979 8.89887 10.44 8.76214 10.3386 8.66093C10.2373 8.55972 10.1004 8.50201 9.95722 8.50005C9.81399 8.4981 9.67564 8.55206 9.57157 8.65047L8.50006 9.72187V4.95839C8.50006 4.83682 8.44738 4.72022 8.35361 4.63426C8.25985 4.5483 8.13267 4.5 8.00006 4.5C7.86745 4.5 7.74028 4.5483 7.64651 4.63426C7.55274 4.72022 7.50006 4.83682 7.50006 4.95839V9.7204L6.42324 8.64407C6.31842 8.54844 6.18077 8.49689 6.03892 8.50015C5.89706 8.5034 5.76192 8.5612 5.66159 8.66154C5.56126 8.76188 5.50346 8.89703 5.50021 9.03889C5.49695 9.18075 5.5485 9.31841 5.64413 9.42324L7.55832 11.3386C7.60952 11.3898 7.67033 11.4305 7.73726 11.4582C7.8042 11.4859 7.87594 11.5001 7.94838 11.5C7.95707 11.5 7.96573 11.4998 7.97438 11.4994Z"
			fill="white"
		/>
	</svg>
)

type IState = {
	page: number
	size: number
	planMonth?: string
	commodityCodeFuzzy?: string
	commodityModelFuzzy?: string
}

interface checkItem {
	commodityId: number
	model?: string
	code?: string
	productLine: number
	plannedQty: number
}
export interface CommodityItem {
	commodityId: number
	categoryName?: string
	productLine?: number
	productLineValue: number
	commodityModel?: string
	commodityCode?: string
	unit?: string
	deliveryPeriod?: number | string
	isPriceVisible?: boolean
	price?: number | string
	num?: number
	plannedQty?: number
}
export default ({ params }: { params: object | null }) => {
	const navigate = useNavigate()
	const [form] = Form.useForm()
	const [selectedRowKey, setSelectedRowKey] = useState<React.Key[]>([])
	const [tableData, setTableData] = useSetState<{ data: CommodityItem[]; loading: boolean; total: number }>({
		data: [],
		loading: false,
		total: 0
	})
	const [loading, setLoading] = useState(false)
	const [state, setState, resetState] = useResetState<IState>({
		page: 1,
		size: 10
	})
	const [checkData, setCheckData] = useState<checkItem[]>([])
	const [showModal, onShowModal] = useBoolean()
	const [modalData, setModalData] = useState<Omit<ConfirmProps, 'visible'>>({
		title: '',
		description: '',
		onCancel: () => {}
	})
	const [dict, setDict] = useState<any>({})
	const [configArr, setConfigArr] = useState<any[]>([])
	const [promptArr, setPromptArr] = useState<any[] | null>(null)
	const isPlanMonthEmpty = useMemo(() => !form.getFieldValue('planMonth'), [form.getFieldValue('planMonth')])
	const [showUploadModal, onShowUploadModal] = useBoolean()
	const [pagination, onPagination] = useBoolean(true)

	useEffect(() => {
		params !== null && getListData()
	}, [state, params])

	const getDict = async () => {
		const dict = await getDictDetails('commodity_product_line_value', false, ObjectStructure)
		setDict(dict)
	}
	const getConfigArr = () => {
		getMallMonthPlanConfig().then((res: any) => {
			const { code, data } = res
			if (code === '00000') {
				setConfigArr(data)
			}
		})
	}
	const dataChange: DatePickerProps['onChange'] = (date, dateString) => {
		if (date) {
			let month = dayjs(dateString as string).startOf('month').format('YYYY-MM-DD')
			let stateMonth = dayjs(month).format('YYYY-MM-DD HH:mm:ss')
			setState((res: any) => ({
				...res,
				planMonth: stateMonth
			}))
			getMallMonthPlanPrompt({ planMonth: month }).then((res: any) => {
				const { code, data } = res
				if (code === '00000') {
					setPromptArr(data)
				}
			})
		} else {
			setPromptArr(null)
			resetState()
		}
	}
	useEffect(() => {
		getDict()
		getConfigArr()
	}, [])
	useEffect(() => {
		if (!form.getFieldValue('planMonth')) {
			setCheckData([])
			setSelectedRowKey([])
		}
	}, [form.getFieldValue('planMonth')])

	const getListData = () => {
		setTableData({ loading: true })
		onPagination.on()
		getCommodityList({ ...params, ...state, type: 2 })
			.then((res: any) => {
				setTableData({
					data: res.data?.records,
					total: res.data?.total,
					loading: false
				})
				setCheckData([])
				setSelectedRowKey([])
			})
			.catch(() => {
				setTableData({ loading: false })
			})
	}

	const onSelectedRowChange = (selectedRowKeys: React.Key[], selectedRows: CommodityItem[]) => {
		if (selectedRowKeys.length > checkData?.length) {
			let newRow: CommodityItem[] = selectedRows.filter(
				item => !checkData?.some(a => a.commodityId === item.commodityId)
			)
			let arrItem: checkItem[] = newRow?.map(i => {
				return {
					commodityId: i.commodityId,
					model: i.commodityModel,
					code: i.commodityCode,
					productLine: i.productLineValue,
					plannedQty: 1
				}
			})
			setCheckData([...checkData, ...arrItem])
		} else {
			let newData = checkData?.filter(i => selectedRowKeys.includes(i.commodityId))
			setCheckData(newData)
		}
		setSelectedRowKey(selectedRowKeys)
	}

	const fileColumns = [
		{
			title: '序号',
			dataIndex: 'commodityId',
			width: 80,
			render: (text: string, record: any, index: number) => <>{index + 1}</>
		},
		{
			title: '型号',
			dataIndex: 'model'
		},
		{
			title: '商品编码',
			dataIndex: 'code'
		},
		{
			title: '原因',
			dataIndex: 'reason'
		}
	]
	const columns: any = [
		{
			title: '序号',
			dataIndex: 'commodityId',
			width: 80,
			render: (text: string, record: any, index: number) => {
				return <>{index + 1}</>
			}
		},
		{
			title: '系列',
			dataIndex: 'categoryName',
			render: (text: string) => <>{text ? text : '--'}</>
		},
		{
			title: '产品线',
			width: 90,
			dataIndex: 'productLineValue',
			render: (text: string) => <>{dict[text + '' || '']}</>
		},
		{
			title: '型号',
			dataIndex: 'commodityModel'
		},
		{
			title: '商品编码',
			dataIndex: 'commodityCode',
			render: (text: string) => <>{text ? text : '--'}</>
		},
		{
			title: '单位',
			width: 60,
			dataIndex: 'unit'
		},
		{
			title: '供货期',
			width: 80,
			dataIndex: 'deliveryPeriod'
		},
		{
			title: '价格(元)',
			dataIndex: 'price',
			align: 'right',
			width: 120,
			render: (text: string, record: any) => (
				<div style={{ color: '#F1761C', fontWeight: 'bold' }}>
					{text == null ? '--' : text == '' ? '￥--.--' : <span>￥{toPrice(Number(text))}</span>}
				</div>
			)
		},
		{
			title: '价格类型',
			dataIndex: 'price',
			width: 120,
			render: (text: string, record: any) => <>{text == null ? '暂无价格' : '基准价'}</>
		},
		{
			title: '选择数量',
			dataIndex: 'plannedQty',
			width: 120,
			render: (text: string, record: any, index: number) => (
				<Form.Item name={[record.commodityId, 'plannedQty']}>
					{selectedRowKey.includes(record.commodityId) ? (
						<div key={record.commodityId}>
							<NumberControl
								type="list"
								value={record.plannedQty || 1}
								onChange={(num: number) => {
									setCheckData(
										checkData?.map((i: any) => {
											if (i.commodityId == record.commodityId) {
												i.plannedQty = num
											}
											return i
										})
									)
								}}
							/>
						</div>
					) : (
						'--'
					)}
				</Form.Item>
			)
		}
	]
	const rowSelection = {
		selectedRowKeys: selectedRowKey,
		onChange: onSelectedRowChange,
		getCheckboxProps: () => ({
			disabled: !form.getFieldValue('planMonth')
		})
	}

	const allMount = useMemo(() => {
		return checkData?.reduce((total, cur) => total + cur.plannedQty, 0) | 0
	}, [checkData.map(item => item.plannedQty), selectedRowKey])
	const onsubmit = () => {
		let month = form.getFieldValue('planMonth')
		let startOfMonth = dayjs(month).startOf('month').valueOf()
		let obj = {
			planMonth: startOfMonth,
			commodityList: checkData
		}
		setLoading(true)
		monthPlanSubmitCheck(obj)
			.then((res: any) => {
				const { code, data } = res
				if (code === '00000') {
					const { checkResult, commodityResultList, failReason } = data
					setLoading(false)
					if (checkResult) {
						onSplit(obj.planMonth, obj.commodityList)
					} else if (!checkResult) {
						if (commodityResultList) {
							setModalData({
								title: '下单确认',
								type: 'table',
								width: 800,
								warningMsg: '以下商品无法下单，请确认是否对其他已选商品进行下单',
								onCancel: () => onShowModal.off(),
								tableContent: (
									<Table
										columns={fileColumns}
										dataSource={commodityResultList}
										rowKey={record => record.commodityId}
										pagination={false}
									></Table>
								),
								footer: [
									{
										key: 'back',
										ghost: true,
										type: 'primary',
										onClick: () => onShowModal.off(),
										btnText: '取消'
									},
									{
										key: 'submit',
										type: 'primary',
										loading: loading,
										onClick: () => {
											let newCommodityList = obj.commodityList?.filter(item => {
												return !commodityResultList.some(
													(i: any) => i.commodityId === item.commodityId
												)
											})
											onSplit(obj.planMonth, newCommodityList)
										},
										btnText: '下单'
									}
								]
							})
						} else {
							setModalData({
								title: '操作失败',
								onCancel: () => onShowModal.off(),
								description: '月计划下单',
								content: failReason,
								warningMsg: '操作失败，请检查！',
								footer: [
									{
										key: 'submit',
										type: 'primary',
										onClick: () => onShowModal.off(),
										btnText: '确定'
									}
								]
							})
						}
						onShowModal.on()
					}
				}
			})
			.catch((err: any) => {
				setLoading(false)
			})
	}
	const onSplit = (startOfMonth: number, commodityList: any[]) => {
		let obj = {
			planMonth: startOfMonth,
			commodityList: commodityList
		}
		monthPlanSplit(obj)
			.then((res: any) => {
				const { code, data } = res
				if (code === '00000') {
					setLoading(false)
					navigate(toPath('/monthly/create-plan'), { state: { key: data } })
				}
			})
			.catch(() => {
				setLoading(false)
			})
	}

	const disabledDate: RangePickerProps['disabledDate'] = current => {
		const currentDate = dayjs()
		const prevMonth = dayjs().subtract(1, 'month')
		const nextMonth = dayjs().add(1, 'month')
		return !(
			current.isSame(currentDate, 'month') ||
			current.isSame(prevMonth, 'month') ||
			current.isSame(nextMonth, 'month')
		)
	}
	const pageChangeHandler = (page: number, pageSize: number) => {
		setState((res: any) => ({
			...res,
			page
		}))
	}
	const sizeChangeHandle = (current: number, size: number) => {
		setState((res: any) => ({
			...res,
			page: current,
			size
		}))
	}
	const onSuccess = (newData: CommodityItem[]) => {
		onShowUploadModal.off()
		let selectedRowKeys = newData.map(i => i.commodityId)
		setSelectedRowKey(selectedRowKeys)
		let tableData = newData.map(i => ({
			...i,
			plannedQty: i.num
		}))
		onPagination.off()
		setTableData({
			data: tableData,
			total: tableData.length,
			loading: false
		})
		let checkData: checkItem[] = newData?.map(i => ({
			commodityId: i.commodityId,
			model: i.commodityModel,
			code: i.commodityCode,
			productLine: i.productLineValue,
			plannedQty: i.num as number
		}))
		setCheckData(checkData)
	}
	return (
		<Template type="link" src="/home/monthly-plan" fillers={<NoPermission />}>
			<div className={modules.montyly_place}>
				<ScrollBar style={{ height: 'calc(var(--home-height) - 250px)' }}>
					{configArr?.length > 0 ? (
						<div className="top">
							<div className="left item" style={{ width: promptArr ? '' : '100%' }}>
								<div>
									<ExclamationCircleOutlined />
								</div>
								<div className="txt">
									{configArr?.map((i: any) => {
										return (
											<p key={i.productLineValue}>
												{dict[i.productLineValue + '' || '']}：{i.msg}
											</p>
										)
									})}
								</div>
							</div>
							{promptArr && (
								<div className="right item">
									<div>
										<ExclamationCircleOutlined />
									</div>
									<div className="txt">
										{promptArr?.map((i: any) => {
											return (
												<p key={i.productLineValue}>
													{dict[i.productLineValue + '' || '']}：{i.msg}
												</p>
											)
										})}
									</div>
								</div>
							)}
						</div>
					) : (
						''
					)}
					<Form form={form} style={{ marginTop: 12 }}>
						<div className="bot">
							<div className="bot">
								<Form.Item label="请选择下单月份" name="planMonth" rules={[{ required: true }]}>
									<DatePicker picker="month" disabledDate={disabledDate} onChange={dataChange} />
								</Form.Item>
								{form.getFieldValue('planMonth') && tableData.data?.length > 0 && (
									<Button
										type="primary"
										style={{ marginLeft: 16 }}
										onClick={() => onShowUploadModal.on()}
									>
										导入
									</Button>
								)}
							</div>
						</div>
						<Form.Item shouldUpdate>
							{() => (
								<>
									<Table
										columns={columns}
										dataSource={tableData.data}
										loading={tableData.loading}
										rowKey={record => record.commodityId}
										rowSelection={{
											type: 'checkbox',
											...rowSelection
										}}
										pagination={
											pagination
												? {
														disabled: tableData.loading,
														showQuickJumper: true,
														showSizeChanger: true,
														pageSize: state.size,
														current: state.page,
														total: tableData.total,
														showTotal: () => `共 ${tableData.total} 条记录`,
														pageSizeOptions: [10, 20, 30, 50, 100, 500, 1000],
														onShowSizeChange: sizeChangeHandle,
														onChange: pageChangeHandler
												  }
												: false
										}
									></Table>
								</>
							)}
						</Form.Item>
					</Form>
				</ScrollBar>
				<div
					style={{
						height: 64,
						opacity: 1,
						background: '#fff',
						zIndex: 99,
						display: 'flex',
						justifyContent: 'flex-end',
						alignItems: 'center',
						paddingRight: 16
					}}
				>
					<div style={{ color: '#666' }}>
						已选择
						<span style={{ color: '#503FA6', fontWeight: 600 }}> {checkData.length} </span>项 共
						<span style={{ color: '#503FA6', fontWeight: 600 }}> {allMount} </span>件
					</div>
					<Button
						type="primary"
						style={{
							marginLeft: 64,
							width: 120,
							height: 28,
							fontSize: 12,
							display: 'flex',
							justifyContent: 'center',
							alignItems: 'center',
							backgroundColor: isPlanMonthEmpty ? '#BCBCBC' : '',
							color: isPlanMonthEmpty ? '#fff' : 'linear-gradient(101deg,#6c5acb 77%, #0c2fab 100%)'
						}}
						onClick={onsubmit}
						loading={loading}
						disabled={isPlanMonthEmpty}
					>
						<Icon component={iconCustom} />
						下单
					</Button>
				</div>
			</div>
			{showUploadModal && (
				<UploadModal
					visible={showUploadModal}
					stepsTitle={['导入月计划', '批量操作结果']}
					hasTip={true}
					template={{ name: '月计划下单-商品导入模板' }}
					selectedRowKey={selectedRowKey}
					uploadConfig={{
						accept: '.xlsx',
						postName: 'file',
						max: 1,
						planMonth: dayjs(form.getFieldValue('planMonth'))
							.startOf('month')
							.format('YYYY-MM-DD HH:mm:ss')
					}}
					onSuccess={onSuccess}
					onClose={() => onShowUploadModal.off()}
				/>
			)}
			{showModal && <ComModal visible={showModal} {...modalData} />}
		</Template>
	)
}
