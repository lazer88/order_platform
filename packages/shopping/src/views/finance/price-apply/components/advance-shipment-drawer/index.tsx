import { drawerStateType, modalDataType } from '../interface'
import { CloseOutlined } from '@ant-design/icons'
import { useEffect, useRef, useState } from '@shared/deps/react'
import Drawer from '@/components/drawer'
import FormRender, { FormInstance, Schema, WidgetProps } from '@/components/form-render'
import modules from '../const.module.scss'
import TitleBar from '@/components/title-bar'
import { CN_RULES_BOOLEAN } from '@/const'
import { columns } from '@/components/approval/config'
import { Button, Space, Table, Tooltip, message } from '@shared/deps/antd'
import { RangePickerProps } from '@shared/deps/antd'
import dayjs from '@shared/deps/dayjs'
import warningIcon from '@/assets/images/icons/warning.png'
import { getDictDetails } from '@/utils/common'
import { ObjectMapStructure } from '@/utils/dict.handler'
import { ModalTypeEnum } from '../const'
import ScrollBar from '@/components/scroll-bar'
import { advanceCreate, advanceEdit, viewAdvanceDelivery } from '@/api/finance/price-apply'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import OperateModal from '../operate-modal'
import { getStatusColor } from '../extension-drawer/const'
import _ from '@shared/deps/lodash'
import { getLatestRejectTaskByInstance } from '@/api/approval'

const dict = await getDictDetails(
	`finance_price_application_status,finance_price_application_advance_delivery_application_status`,
	false,
	ObjectMapStructure
)

const applyDrawer = (props: {
	drawerState: drawerStateType
	setDrawerState: Function
	onClose: Function
	onSubmit: Function
}) => {
	const { drawerState, setDrawerState, onClose } = props
	const [editButton, setEditButton] = useState(false)
	const [loading, setLoading] = useState(false)
	const [saveLoading, setSaveoading] = useState(false)

	const formRef = useRef<FormInstance>(null)
	const [advanceDelivery, setAdvanceDelivery] = useState<any>({})
	const [tableTaskList, setTableTaskList] = useState<any>([])

	const [modalData, setModalData] = useSetState<modalDataType>({
		visible: false,
		operateType: '',
		id: 0,
		failData: { title: '编辑保存失败', msg: '此价格申请单已不存在', warningMsg: '保存失败，请检查！' }
	})
	const titleBar = (props: any) => (
		<TitleBar style={{ marginBottom: '0px' }} label={<span style={{ fontWeight: 'bold' }}>{props.label}</span>} />
	)
	const SiteInput = useMemoizedFn(({ readOnly, value, ...rest }: WidgetProps) => {
		if (rest.schema.title === '状态') {
			return (
				<div>
					<span style={{ color: getStatusColor(advanceDelivery?.status ?? 0), fontWeight: 600 }}>
						{
							dict?.finance_price_application_advance_delivery_application_status[
								advanceDelivery?.status ?? 0
							]
						}
					</span>
					{/* {advanceDelivery?.status == 22 ? <span style={{ fontSize: '12px', color: '#666666', marginLeft: '8px' }}>({showStringByLength(advanceDelivery?.processInstanceName, 8)})</span> : null} */}
				</div>
			)
		} else if (rest.schema.title === '申请人') {
			return value && value?.length ? (
				<Tooltip placement="top" title={value} color="#fff" styles={{
                                body: { color: '#333' }
                            }}>
					{value.slice(0, 5)}...
				</Tooltip>
			) : (
				''
			)
		} else {
			return value ?? ''
		}
	})
	const disabledDate: RangePickerProps['disabledDate'] = current => {
		return current && current < dayjs().subtract(1, 'days').endOf('day')
	}
	const formTable = useMemoizedFn(() => {
		return (
			<Table
				// className="table-wrapper-margin"
				rowKey="id"
				columns={columns}
				loading={loading}
				dataSource={tableTaskList}
				pagination={false}
			/>
		)
	})
	const getText = ({ readOnly, value, ...rest }: WidgetProps) => {
		return value ?? '--'
	}
	const formList: Schema = {
		type: 'object',
		column: 3,
		labelWidth: 120,
		displayType: 'row',
		colon: ['look'].includes(drawerState?.type),
		properties: {
			title_one: {
				type: 'string',
				cellSpan: 3,
				className: 'mr_bot_10',
				hidden: !['look'].includes(drawerState?.type),
				props: {
					label: '基础信息'
				},
				widget: 'titleBar'
			},
			status: {
				type: 'string',
				widget: 'SiteInput',
				readOnlyWidget: 'SiteInput',
				title: '状态',
				hidden: !['look'].includes(drawerState?.type)
			},
			applicantName: {
				type: 'string',
				widget: 'SiteInput',
				readOnlyWidget: 'SiteInput',
				title: '申请人',
				hidden: !['look'].includes(drawerState?.type)
			},
			applicationTime: {
				type: 'string',
				widget: 'SiteInput',
				readOnlyWidget: 'SiteInput',
				required: true,
				title: '申请时间',
				hidden: !['look'].includes(drawerState?.type)
			},
			title_two: {
				type: 'string',
				cellSpan: 3,
				widget: 'titleBar',
				className: ['look'].includes(drawerState?.type) ? 'mr_bot10_top64' : 'mr_bot_10',
				props: {
					label: '申请信息'
				}
			},
			estimateDeliveryTime: {
				title: '预计发货时间',
				type: 'string',
				widget: 'datePicker',
				className: 'col_333',
				hidden:
					(![22, 23].includes(drawerState?.record?.status ?? 0) && drawerState.type === 'add') ||
					(!editButton && drawerState.type === 'look'),
				rules: [{ required: true, message: '请选择预计发货时间' }],
				props: {
					disabledDate: disabledDate,
					disabled:
						(![22, 23].includes(drawerState?.record?.status ?? 0) && drawerState.type === 'add') ||
						(!editButton && drawerState.type === 'look')
				}
			},
			applicationReason: {
				type: 'string',
				title: '申请原因',
				widget: 'textArea',
				className: 'col_333',
				hidden:
					(![22, 23].includes(drawerState?.record?.status ?? 0) && drawerState.type === 'add') ||
					(!editButton && drawerState.type === 'look'),
				placeholder: '请输入申请原因（800字符内）',
				// width: '100%',
				cellSpan: 3,
				rules: [{ required: true, message: '请输入申请原因' }, ...CN_RULES_BOOLEAN],
				props: {
					maxLength: 800,
					disabled:
						(![22, 23].includes(drawerState?.record?.status ?? 0) && drawerState.type === 'add') ||
						(!editButton && drawerState.type === 'look')
				}
			},
			estimateDeliveryTime_show: {
				title: '预计发货时间',
				type: 'string',
				hidden:
					([22, 23].includes(drawerState?.record?.status ?? 0) && drawerState.type === 'add') ||
					(editButton && drawerState.type === 'look'),
				widget: 'input',
				disabled: true,
				placeholder: '请输入预计发货时间',
				className: 'content_show'
			},
			applicationReason_show: {
				type: 'string',
				title: '申请原因',
				hidden:
					([22, 23].includes(drawerState?.record?.status ?? 0) && drawerState.type === 'add') ||
					(editButton && drawerState.type === 'look'),
				widget: 'textArea',
				disabled: true,
				placeholder: '请输入申请原因',
				className: 'content_show',
				cellSpan: 3
			},
			title_thr: {
				type: 'string',
				cellSpan: 3,
				widget: 'titleBar',
				className: 'mr_bot10_top64',
				hidden: !['look'].includes(drawerState?.type) || advanceDelivery?.status !== 23,
				props: {
					label: '审批记录'
				}
			},
			table: {
				type: 'string',
				cellSpan: 3,
				widget: 'formTable',
				hidden: !['look'].includes(drawerState?.type) || advanceDelivery?.status !== 23
			}
		}
	}
	const getErr = useMemoizedFn((err: any) => {
		if (err.response?.data?.popupType == 2 || err.popupType == 2) {
			setModalData({
				visible: true,
				operateType: ModalTypeEnum.NEW_OPERATE_FAIL_TABLE,
				failData: {
					title: '提交提前发货申请',
					msg: err.response?.data?.msg || err?.msg
				}
			})
		}
	})
	const goSave = useMemoizedFn(() => {
		formRef.current?.validateFields().then(val => {
			setSaveoading(true)
			if (drawerState.type === 'add') {
				advanceCreate({
					applicationReason: val.applicationReason,
					estimateDeliveryTime: val.estimateDeliveryTime
						? dayjs(val.estimateDeliveryTime).format('YYYY-MM-DD')
						: undefined,
					priceApplicationId: drawerState?.record?.id
				})
					.then(() => {
						message.success('提交提前发货申请单成功')
						setModalData({ type: '', visible: false })
						onClose()
					})
					.catch(err => {
						getErr(err)
					})
					.finally(() => setSaveoading(false))
			} else {
				advanceEdit({
					applicationReason: val.applicationReason,
					estimateDeliveryTime: val.estimateDeliveryTime
						? dayjs(val.estimateDeliveryTime).format('YYYY-MM-DD')
						: undefined,
					id: advanceDelivery.id,
					priceApplicationId: drawerState?.record?.id
				})
					.then(() => {
						message.success('提交提前发货申请单成功')
						setModalData({ type: '', visible: false })
						onClose()
					})
					.catch(err => {
						getErr(err)
					})
					.finally(() => setSaveoading(false))
			}
		})
	})

	useEffect(() => {
		if (drawerState.open && drawerState.record?.advanceDeliveryApplicationId) {
			setLoading(true)
			viewAdvanceDelivery(drawerState.record?.advanceDeliveryApplicationId ?? 0)
				.then(({ data }) => {
					setAdvanceDelivery(data)
					// estimateDeliveryTime_show
					// applicationReason_show
					const getTime = data.estimateDeliveryTime
						? dayjs(data.estimateDeliveryTime).format('YYYY-MM-DD')
						: undefined
					formRef.current?.setValues({
						...data,
						applicationTime: dayjs(data.applicationTime).format('YYYY-MM-DD HH:mm:ss'),
						estimateDeliveryTime: getTime,
						estimateDeliveryTime_show: getTime ?? undefined,
						applicationReason_show: data.applicationReason ?? undefined
					})
					if (data.processInstanceId) {
						getLatestRejectTaskByInstance({ processInstanceId: data.processInstanceId }).then(res => {
							const list = res.data
								? [res.data]?.map((col: object, index: number) => ({ ...col, key: index + 1 }))
								: []
							setTableTaskList(list)
						})
					}
				})
				.finally(() => setLoading(false))
		} else {
			setEditButton(false)
			formRef.current?.resetFields()
		}
	}, [drawerState.open])

	return (
		<div>
			<Drawer
				title={
					<div className="header-node">
						<span>申请提前发货</span>
						<CloseOutlined onClick={() => setDrawerState({ type: '', open: false })} />
					</div>
				}
				// open={true}
				open={drawerState.open}
				width={1200}
				onClose={() => setDrawerState({ type: '', open: false })}
				footer={
					<>
						<div style={{ position: 'relative' }}>
							{![22, 23].includes(drawerState?.record?.status ?? 0) && drawerState.type === 'add' && (
								<div
									style={{
										position: 'absolute',
										width: '1200px',
										height: '30px',
										lineHeight: '30px',
										top: '-41px',
										left: '-16px',
										backgroundColor: '#ffe1e4'
									}}
								>
									<img
										style={{
											width: '16px',
											height: '16px',
											marginLeft: '16px',
											marginRight: '8px',
											marginTop: '-3px'
										}}
										src={warningIcon}
									/>
									<span style={{ color: '#FF5F67' }}>{`价格申请单当前状态为“${
										dict.finance_price_application_status[drawerState.record?.status ?? 0]
									}”，不可申请提前发货`}</span>
								</div>
							)}
						</div>
						<div
							style={{
								display: 'flex',
								justifyContent: 'end',
								alignItems: 'center'
							}}
						>
							<Space size={16}>
								{(drawerState.type === 'add' || (drawerState.type === 'look' && editButton)) && (
									<Button
										type="primary"
										ghost
										onClick={() => setDrawerState({ type: '', open: false })}
									>
										取消
									</Button>
								)}
								{(drawerState.type === 'add' || (drawerState.type === 'look' && editButton)) && (
									<Button
										type="primary"
										loading={saveLoading}
										disabled={![22, 23].includes(drawerState?.record?.status ?? 0)}
										onClick={() => {
											goSave()
										}}
									>
										提交
									</Button>
								)}
								{drawerState.type === 'look' && !editButton && (
									<Button
										type="primary"
										ghost
										onClick={() => setDrawerState({ type: '', open: false })}
									>
										关闭
									</Button>
								)}
							</Space>
						</div>
					</>
				}
			>
				<ScrollBar>
					{drawerState.type === 'look' &&
						[22, 23].includes(drawerState?.record?.status ?? 0) &&
						[23].includes(advanceDelivery.status ?? 0) && (
							<Button
								type="primary"
								ghost
								style={{ marginBottom: '10px' }}
								onClick={() => {
									setEditButton(true)
								}}
							>
								编辑
							</Button>
						)}
					<FormRender
						className={drawerState.type === 'look' ? modules.content_drawer : modules.content}
						ref={formRef}
						colon={false}
						schema={formList}
						widgets={{ titleBar, SiteInput, formTable, getText }}
					/>
				</ScrollBar>
			</Drawer>
			<OperateModal {...modalData} onClose={() => setModalData({ visible: false, operateType: '', num: undefined })} />
		</div>
	)
}
export default applyDrawer
