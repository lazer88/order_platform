import ConfirmModal, { ConfirmProps } from '@/components/confirm-modal'
import React, { useEffect, useState } from '@shared/deps/react'
import { Button, Input, Table, Space, Select, message, InputNumber } from '@shared/deps/antd'
import { menuBtnFillType, menuBtnType, ModalTypeEnum } from './const'
import modules from './const.module.scss'
import warningIcon from '@/assets/images/icons/warning.png'
import { excelRoundType, FailData } from './interface'
import { getDictInfo } from '@/utils/common'
import { STRUCTURE } from '@/utils/dict.handler'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'

const dict = await getDictInfo(
	`finance_price_application_resource_category,finance_price_application_declaration_type`,
	false,
	STRUCTURE.OBJECT_MAP
)
interface Props {
	width?: number
	visible: boolean
	operateType: string
	onClose: Function
	failData?: FailData
	num?: number
	batchDel?: Function
	delSelect?: Function
	submit?: Function
	AddProduct?: Function
	getDisable?: Function
	getEnable?: Function
	getCancel?: Function
	type?: string
	loading?: boolean
}

const OperateModal = (props: Props) => {
	const { Option } = Select

	const {
		visible,
		operateType,
		onClose,
		failData,
		num,
		getCancel,
		delSelect,
		submit,
		AddProduct,
		getDisable,
		getEnable,
		batchDel,
		loading
	} = props
	const [modalData, setModalData] = useState<Omit<ConfirmProps, 'visible'>>({
		title: '',
		description: ''
	})

	const [modalStatus, setModalStatus] = useSetState<excelRoundType>({
		selectValue: undefined,
		roundValue: undefined,
		roundType: undefined,
		roundSelectType: undefined,
		roundNumber: undefined
	})

	const modalDataTitle: Record<string, Record<string, Record<string, string>>> = {
		DISABLE: {
			prices: { bSpan: '禁用价格申请', span: '禁用后，此价格申请单将不生效，', msg: '请确认，是否继续禁用？' },
			contract: { bSpan: '禁用价格申请', span: '禁用后，此价格申请单将不生效，', msg: '请确认，是否继续禁用？' },
			advanceshipment: { bSpan: '禁用预估价', span: '禁用后，预估价将不生效，', msg: '请确认，是否继续？' }
		},
		ENABLE: {
			pricesON: {
				bSpan: '启用价格申请',
				span: '此价格申请单仍有效，启用后将继续生效，',
				msg: '请确认，是否继续启用？'
			},
			pricesOFF: {
				bSpan: '启用价格申请',
				span: '此价格申请单已失效，启用后将直接失效，',
				msg: '请确认，是否继续启用？'
			},
			advanceshipmentON: {
				bSpan: '启用预估价',
				span: '此预估价格申请单仍有效，启用后将继续生效，',
				msg: '请确认，是否继续？'
			},
			advanceshipmentOFF: {
				bSpan: '启用预估价',
				span: '此预估价格申请单已失效，启用后将直接失效，',
				msg: '请确认，是否继续？'
			},
			contractON: {
				bSpan: '启用价格申请',
				span: '此价格申请单仍有效，启用后将继续生效，',
				msg: '请确认，是否继续启用？'
			},
			contractOFF: {
				bSpan: '启用价格申请',
				span: '此价格申请单已失效，启用后将直接失效，',
				msg: '请确认，是否继续启用？'
			},
		},
		CANCEL: {
			prices: { bSpan: '作废价格申请', span: '作废后，此价格申请单将永久失效，', msg: '请确认，是否继续作废？' },
			advanceshipment: { bSpan: '作废预估价', span: '作废后，预估价将永久失效，', msg: '请确认，是否继续？' },
			contract: { bSpan: '作废价格申请', span: '作废后，此价格申请单将永久失效，', msg: '请确认，是否继续作废？'}
		}
	}
	const tabColumns: { [key: string]: any } = {
		tableColumns: [
			{
				title: '商品型号',
				dataIndex: 'model',
				render: (text: string) => <div style={{ fontWeight: 'normal' }}>{text ? text : '--'}</div>
			},
			{
				title: '商品编码',
				dataIndex: 'code',
				render: (text: string) => <span style={{ fontWeight: 'normal' }}>{text ? text : '--'}</span>
			},
			{
				title: '生产用编码',
				dataIndex: 'productionCode',
				render: (text: string) => <span style={{ fontWeight: 'normal' }}>{text ? text : '--'}</span>
			},
			{
				title: '失败原因',
				dataIndex: 'reason',
				render: (text: string) => <span style={{ fontWeight: 'normal' }}>{text}</span>
			}
		],
		failTableColumns: [
			{
				title: '商品型号',
				dataIndex: 'commodityModel',
				render: (text: string) => (text ? text : '--')
			},
			{
				title: '商品编号',
				dataIndex: 'commodityCode',
				render: (text: string) => (text ? text : '--')
			},
			{
				title: '生产用编码',
				dataIndex: 'productionCode',
				render: (text: string) => (text ? text : '--')
			},
			{
				title: '失败原因',
				dataIndex: 'failReason',
				render: (text: string) => (text ? text : '--')
			}
		]
	}

	useEffect(() => {
		setModalStatus({
			selectValue: undefined,
			roundValue: undefined,
			roundType: undefined,
			roundSelectType: undefined,
			roundNumber: undefined
		})
	}, [visible])

	useEffect(() => {
		if (visible) {
			openModal(operateType)
		}
	}, [modalStatus, loading])

	const openModal = useMemoizedFn((type: string) => {
		const cancleBth = (
			<Button onClick={() => onClose()} ghost type="primary">
				取消
			</Button>
		)
		const confirmBth = (
			<Button loading={loading} type="primary" onClick={() => onClose()}>
				确定
			</Button>
		)
		const modalOption: { [key: string]: Omit<ConfirmProps, 'visible'> } = {
			[ModalTypeEnum.SELECT]: {
				title: '选择确认',
				width: 360,
				description: <div>当前选择商品与已选商品产品线不一致，</div>,
				warningMsg: '将覆盖已选商品，请确认，是否继续？',
				footer: [
					<>
						{cancleBth}
						<Button
							type="primary"
							loading={loading}
							onClick={() => {
								AddProduct?.()
							}}
						>
							覆盖
						</Button>
					</>
				]
			},
			[ModalTypeEnum.DISABLE]: {
				title: '禁用确认',
				width: 360,
				description: (
					<div>
						<div>{modalDataTitle.DISABLE?.[failData?.type ?? '']?.bSpan}</div>
						<div style={{ fontWeight: 'normal', paddingTop: '8px' }}>
							{modalDataTitle.DISABLE?.[failData?.type ?? '']?.span}
						</div>
					</div>
				),
				warningMsg: modalDataTitle.DISABLE?.[failData?.type ?? '']?.msg,
				footer: [
					<>
						{cancleBth}
						<Button
							loading={loading}
							style={{ borderColor: 'red', color: 'red' }}
							onClick={async () => {
								getDisable?.(failData?.type)
							}}
						>
							禁用
						</Button>
					</>
				]
			},
			[ModalTypeEnum.ENABLE]: {
				title: '启用确认',
				width: 360,
				description: (
					<div>
						<div>{modalDataTitle.ENABLE?.[failData?.type ?? '']?.bSpan}</div>
						<div style={{ fontWeight: 'normal', paddingTop: '8px' }}>
							{modalDataTitle.ENABLE?.[failData?.type ?? '']?.span}
						</div>
					</div>
				),
				warningMsg: modalDataTitle.ENABLE?.[failData?.type ?? '']?.msg,
				footer: [
					<>
						{cancleBth}
						<Button
							loading={loading}
							type="primary"
							onClick={() => {
								getEnable?.(failData?.type)
							}}
						>
							启用
						</Button>
					</>
				]
			},
			[ModalTypeEnum.CANCEL]: {
				title: '作废确认',
				width: 360,
				description: (
					<div>
						<div>{modalDataTitle.CANCEL?.[failData?.type ?? '']?.bSpan}</div>
						<div style={{ fontWeight: 'normal', paddingTop: '8px' }}>
							{modalDataTitle.CANCEL?.[failData?.type ?? '']?.span}
						</div>
					</div>
				),
				warningMsg: modalDataTitle.CANCEL?.[failData?.type ?? '']?.msg,
				errList: (
					<div style={{ width: 360 }} className={modules.rowWarning}>
						<img
							src={warningIcon}
							style={{ marginRight: '5px', marginBottom: '2px' }}
							height={14}
							width={14}
						/>
						<span>{'注意：作废后，将同步设置【允许延期=否】'}</span>
					</div>
				),
				footer: [
					<>
						{cancleBth}
						<Button
							loading={loading}
							style={{ borderColor: 'red', color: 'red' }}
							onClick={() => {
								getCancel?.(failData?.type)
							}}
						>
							作废
						</Button>
					</>
				]
			},
			[ModalTypeEnum.DELETE]: {
				title: '删除确认',
				width: 360,
				description: <div>删除后，数据不可恢复</div>,
				warningMsg: '请确认，是否继续删除？',
				footer: [
					<>
						{cancleBth}
						<Button
							loading={loading}
							style={{ borderColor: 'red', color: 'red' }}
							onClick={() => {
								delSelect?.()
							}}
						>
							删除
						</Button>
					</>
				]
			},
			[ModalTypeEnum.BATCH_DEL]: {
				title: '批量-删除确认',
				num: num,
				width: 360,
				description: <div>删除后，数据不可恢复</div>,
				warningMsg: '请确认，是否继续删除？',
				footer: [
					<>
						{cancleBth}
						<Button
							loading={loading}
							style={{ borderColor: 'red', color: 'red' }}
							onClick={() => {
								delSelect?.()
							}}
						>
							批量删除
						</Button>
					</>
				]
			},
			[ModalTypeEnum.SUBMIT]: {
				title: '提交',
				num: num,
				width: 360,
				description: <div>提交后不可修改</div>,
				warningMsg: '请确认，是否继续提交？',
				footer: [
					<>
						{cancleBth}
						<Button
							loading={loading}
							type="primary"
							onClick={() => {
								submit?.()
							}}
						>
							提交
						</Button>
					</>
				]
			},
			[ModalTypeEnum.OPERATE_FAIL]: {
				title: `${failData?.title}`,
				width: failData?.table ? 900 : 360,
				description: (
					<>
						{failData?.table ? (
							<>
								<div style={{ marginLeft: '20px' }}>
									{failData?.type ? <div>{failData?.type}</div> : null}
									<div style={{ fontWeight: 500, marginTop: '8px' }}>{failData?.msg}</div>
								</div>
								<div className={modules.warning}>
									<div style={{ fontWeight: 500 }}>
										<img src={warningIcon} />
										{`${failData?.title}，请检查！`}
									</div>
								</div>
								<Table
									columns={
										failData.columnsType
											? tabColumns[failData.columnsType ?? '']
											: tabColumns.tableColumns
									}
									dataSource={failData.table}
									rowKey="commodityId"
									pagination={false}
								></Table>
							</>
						) : (
							<div>{failData?.msg}</div>
						)}
					</>
				),
				warningMsg: failData?.table ? '' : failData?.warningMsg,
				footer: [confirmBth]
			},
			[ModalTypeEnum.NEW_BATCH_DEL]: {
				title: `批量${failData?.title}`,
				num: num,
				width: ['declarationType', 'resourceCategory'].includes(props.type ?? '') ? 475 : 720,
				description: (
					<>
						<div style={{ marginBottom: '8px', fontWeight: 600, fontSize: '16px' }}>
							<span>
								填写
								{!['declarationType', 'resourceCategory'].includes(props.type ?? '')
									? `${props?.failData?.title === '调价' ? '调价' : '预估价'}运算公式`
									: menuBtnFillType?.[props.type ?? '']?.label}
							</span>
						</div>
						<div style={{ fontWeight: 500, fontSize: '14px' }}>
							{!['declarationType', 'resourceCategory'].includes(props.type ?? '')
								? `已勾选商品将根据以下公式计算更新【${props?.failData?.title === '调价' ? '调整' : '预估'
								}单价】`
								: `已勾选商品将填入/更新以下【${menuBtnFillType?.[props.type ?? '']?.label}】，`}
						</div>
					</>
				),
				warningMsg: (
					<div style={{ display: 'inline-table' }}>
						<div>请确认，是否继续？</div>
						<div style={{ marginTop: '10px' }}>
							{!['declarationType', 'resourceCategory'].includes(props.type ?? '') ? (
								<div>
									<div className={modules['span_A']}>
										<span className={modules['spot_A']}>{`${props?.failData?.title === '调价' ? '调整' : '预估'
											}单价(元)=`}</span>
									</div>
									<Select
										style={{ width: '110px' }}
										options={[
											{ label: 'ROUND', value: 1 },
											{ label: 'ROUNDUP', value: 2 }
										]}
										value={modalStatus.roundType}
										placeholder={'请选择'}
										onChange={val => {
											setModalStatus({ roundType: val })
										}}
									/>
									<span style={{ color: '#000' }}>（</span>
									<Input
										style={{ maxWidth: 90 }}
										disabled
										value={`${menuBtnType?.[props.type ?? '']?.label || ''}`}
									></Input>
									<Select
										style={{ width: 90 }}
										value={modalStatus.roundSelectType}
										placeholder={'请选择'}
										onChange={val => {
											setModalStatus({ roundSelectType: val })
										}}
									>
										<Option value={1}>×</Option>
										<Option value={2}>÷</Option>
									</Select>
									<Input
										style={{ width: 110, verticalAlign: 'bottom' }}
										placeholder="请输入"
										addonAfter="%"
										value={modalStatus.roundValue}
										onChange={(e: any) => {
											setModalStatus({
												roundValue: e.target.value
													.match(/^[0-9]{0,4}\.([0-9]{0,2})|^[0-9]{0,4}/)[0]
													.replace(/^0\d/g, '')
											})
										}}
									/>
									<span style={{ color: '#000' }}>，</span>
									<InputNumber
										style={{ width: 75 }}
										value={modalStatus.roundNumber}
										placeholder={'请输入'}
										max={2}
										min={-3}
										onChange={(e: any) => {
											setModalStatus({ roundNumber: e })
										}}
									></InputNumber>
									<span style={{ color: '#000' }}>）</span>
									<div style={{ backgroundColor: '#fef1e8', marginTop: '16px', padding: '8px' }}>
										<span style={{ color: '#9d9d9d' }}>计算逻辑复核:</span>
										<span style={{ color: '#333333', marginLeft: '5px' }}>
											<span>{`${props?.failData?.title === '调价' ? '调整' : '预估'
												}单价(元)=`}</span>
											<span>{`${modalStatus.roundType === undefined
													? ''
													: modalStatus.roundType === 1
														? 'ROUND'
														: 'ROUNDUP'
												}`}</span>
											<span>
												{modalStatus.roundSelectType !== undefined &&
													modalStatus.roundValue !== undefined &&
													modalStatus.roundNumber !== undefined
													? ` (${menuBtnType?.[props.type ?? '']?.label || ''} ${modalStatus.roundSelectType === 1 ? '×' : '÷'
													}${modalStatus.roundValue?.length
														? modalStatus.roundValue
														: '0'
													}% ，${modalStatus.roundNumber || 0})`
													: ''}
											</span>
										</span>
									</div>
								</div>
							) : (
								<div>
									<div className={modules['span_A']}>
										<span className={modules['spot']}>{`${menuBtnFillType?.[props.type ?? '']?.label
											}`}</span>
									</div>
									<Select
										style={{ width: '200px' }}
										placeholder="请选择"
										options={
											props.type === 'declarationType'
												? dict.map.finance_price_application_declaration_type
												: props.type === 'resourceCategory'
													? dict.map.finance_price_application_resource_category
													: []
										}
										value={modalStatus.selectValue ?? undefined}
										onChange={val => {
											setModalStatus({ selectValue: val })
										}}
									/>
								</div>
							)}
						</div>
					</div>
				),
				footer: [
					<Space size={16}>
						{cancleBth}
						{
							<Button
								type="primary"
								loading={loading}
								onClick={() => {
									if (['declarationType', 'resourceCategory'].includes(props.type ?? '')) {
										if (modalStatus.selectValue) {
											batchDel?.(modalStatus, failData?.title, props.type)
										} else {
											message.error('请选择填写值')
										}
									} else {
										if (
											modalStatus.roundType &&
											modalStatus.roundSelectType &&
											(modalStatus.roundValue || modalStatus.roundValue === '0') &&
											(modalStatus.roundNumber || modalStatus.roundNumber === 0)
										) {
											if (
												modalStatus.roundSelectType === 2 &&
												Number(modalStatus.roundValue) === 0
											) {
												message.error('除数不能为0')
												return
											}
											batchDel?.(modalStatus, failData?.title, props.type)
										} else {
											message.error('请完成运算公式')
										}
									}
								}}
							>
								批量填入
							</Button>
						}
					</Space>
				]
			},
			[ModalTypeEnum.OPERATE_FAIL_TABLE]: {
				title: '操作失败',
				width: 360,
				description: (
					<div>
						<div>{failData?.title}</div>
						<div style={{ fontWeight: 'normal', paddingTop: '8px' }}>{failData?.msg}</div>
					</div>
				),
				warningMsg: '操作失败，请检查！',
				footer: [confirmBth]
			},
			[ModalTypeEnum.NEW_OPERATE_FAIL_TABLE]: {
				title: `${failData?.type}失败`,
				width: props.width ?? failData?.table ? 900 : 360,
				description: (
					<>
						<div style={{ fontWeight: 'bold' }}>{`${failData?.title}`}</div>
						<div style={{ fontWeight: 'normal', paddingTop: '8px' }}>{failData?.msg}</div>
					</>
				),
				warningMsg: `${failData?.type}失败，请检查！`,
				footer: [confirmBth]
			},
			[ModalTypeEnum.CURRENT]: {
				title: `${failData?.title}`,
				width: 360,
				description: (
					<>
						<div style={{ marginBottom: '8px', fontWeight: 600, fontSize: '16px' }}>
							{failData?.descriptionTitle}
						</div>
						<div style={{ fontWeight: 500, fontSize: '14px' }}>{failData?.msg}</div>
					</>
				),
				warningMsg: failData?.warningMsg,
				footer: [
					<>
						{failData?.cancelButtonProps?.show ? (
							<Button onClick={() => onClose()} ghost type="primary">
								{failData?.cancelButtonProps?.value ?? '取消'}
							</Button>
						) : null}
						{failData?.okButtonProps?.show ? (
							<Button
								loading={loading}
								type="primary"
								onClick={() => {
									submit?.()
								}}
							>
								{failData?.okButtonProps?.value ?? '确定'}
							</Button>
						) : null}
					</>
				]
			}
		}
		setModalData({ ...modalOption[type] })
	})

	return (
		<>
			<ConfirmModal
				{...modalData}
				visible={visible}
				onCancel={() => onClose()}
				title={<span style={{ fontWeight: 600 }}>{modalData.title}</span>}
			/>
		</>
	)
}

export default OperateModal
