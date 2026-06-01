import { Form, Input, message, Select, Space, Switch, Tooltip, Typography } from '@shared/deps/antd'
import { Schema } from '@shared/deps/form-render'
import { crossSystem, downloadFileFromStream, getBtnJurisdiction, showStringByLength, toPrice } from '@/utils/common'
import dayjs from '@shared/deps/dayjs'
import OverLine from '@/components/overLine'
import _ from '@shared/deps/lodash'
import modules from './const.module.scss'
import { DataType, excelRoundType, Item, TabColumnsProps, todoTaskType } from './interface'
import { ColumnsType, MenuItemType } from '@shared/deps/antd'
import { financeFileDownLoad } from '@/api/finance/price-apply'
import { getSystemToken } from '@/api/login'
import { DownloadOutlined, ExclamationCircleOutlined } from '@ant-design/icons'
import { QuestionCircleOutlined } from '@ant-design/icons'
import { useState } from 'react'
import { useMemoizedFn } from 'ahooks'
import { downloadLargeFile } from '@shared/src/views/price-apply/config'
import { toAdminPath } from '@/const'

export const pricePathNameList = [
	toAdminPath('/finance/price-apply/prices/look'),
	toAdminPath('/finance/price-apply/prices/look-estimated-price'),
	toAdminPath('/finance/price-apply/prices/official-price'),
	toAdminPath('/finance/price-apply/contract/look')
]


export const getOrderStatusColor = (status: number) => {
	const obj: { [key: number]: string } = {
		21: '#F3B617', // 待提交
		22: '#503FA6', // 审批中
		23: '#F03C3C', // 已驳回
		24: '#45AF2E', // 已通过
		33: '#B0AEB9', // 已失效
		39: '#B0AEB9', // 已作废
		68: '#B0AEB9', // 已禁用
		70: '#45AF2E', // 生效中
		73: '#B0AEB9', // 已取消
	}
	return obj[status]
}

export const getExtensionStatusColor = (status: number) => {
	const obj: { [key: number]: string } = {
		22: '#503FA6', // 审批中
		23: '#F03C3C', // 已驳回
		24: '#45AF2E' // 已通过
	}
	return obj[status]
}

export const getFileCustomName = (val?: string) => {
	const name = val ?? ''
	const newName = [name.slice(0, name.lastIndexOf('.')), name.slice(name.lastIndexOf('.'))]
	const customName = newName[0].length > 12 ? `...${newName[0].slice(newName[0].length - 12)}${newName[1]}` : name ?? ''
	return val ? customName : ''
}

export const ShowLineUpload = (props: { value: { id: number, name: string, ossUrl: string }, width?: number, len?: number }) => {
	const width = props.width ?? 220
	const len = props.len ?? 12
	const { id, name, ossUrl } = props.value ?? {}
	const key: number = name?.lastIndexOf('.')
	const fileName = key > 0 ? name?.slice(0, name?.lastIndexOf('.')) : name
	const fileType = key > 0 ? name?.slice(name?.lastIndexOf('.')) : ''
	const [fileDownStatus, setFileDownStatus] = useState(true)
	const downloadLargeFilefn = useMemoizedFn((val: { ossUrl: string, name: string }) => {
		if (fileDownStatus) {
			setFileDownStatus(false)
			downloadLargeFile({ fileUrl: val.ossUrl, fileName: val.name })
				.finally(() => {
					setFileDownStatus(true)
				})
		} else {
			message.warning('文件下载中，请稍后')
		}
	})
	return id ? <div
		style={{
			width: width,
			lineHeight: '22px',
			padding: '0px 8px',
			display: 'flex',
			justifyContent: 'space-between',
			backgroundColor: '#f5f4fb',
			borderRadius: '3px',
		}}
	>
		<div style={{ maxWidth: `${width - 36}` }}>
			<Tooltip style={{ maxWidth: `${width - 36}` }} title={name} color="white" styles={{ body: { color: '#333' } }}>
				<span style={{ maxWidth: `${width - 60}`, color: '#333333', }}>{key > 0 ?
					fileName.length > len ? `...${fileName.slice(fileName.length - len)}` : fileName ?? ''
					: name}</span>
				<span style={{ color: '#aaa' }}>{fileType}</span>
			</Tooltip>
		</div>
		<div style={{ width: '15px', marginLeft: '5px' }}>
			<DownloadOutlined
				onClick={() => {
					if (ossUrl) {
						downloadLargeFilefn(props.value)
					} else {
						financeFileDownLoad(id).then(({ data }) => {
							downloadFileFromStream(data, name ?? '')
						})
					}
				}}
				title='文件下载'
			/>
		</div>
	</div> : <></>
}

const operatePermiss: Record<string, string> = {
	新增: 'add',
	查看: 'look',
	编辑: 'edit',
	提交: 'submit',
	删除: 'delete',
	作废: 'cancel',
	禁用: 'change-status',
	启用: 'change-status',
	调整: 'adjust',
	审批单: 'approve',
	审批进度: 'approve-progress',
	授予预估价: 'estimated-price',
	编辑预估价: 'edit-estimated-price',
	查看预估价: 'look-estimated-price',
	查看正式价: 'official-price'
}
export const bntList = [
	'查看',
	'审批单',
	'审批进度',
	'编辑',
	'提交',
	'删除',
	'查看预估价',
	'查看正式价',
	'授予预估价',
	'编辑预估价',
	'禁用',
	'启用',
	'作废',
]

export const lodashToFixed = (val: string | number) => _.round(Number(val), 2).toFixed(2)

export const lodashToFixed_Int = (val: string | number, num?: number) => _.round(Number(val), num ?? 2).toFixed(2)

const getNumberSymbol = (price: number) => {
	const val = price !== 0 ? lodashToFixed(Math.abs(price)) : '--'
	return <span
		style={{ color: val === '--' ? '#000000' : price > 0 ? '#45AF2E' : '#F03C3C' }}>
		{price !== 0 ? <span style={{ fontWeight: 'bold' }}>{price > 0 ? '+' : '-'}</span> : null}
		{val}
	</span>
}

// 250430之前原有(inVisibleFieldTagsList/无权限)字段新增权限,使用invisibleFieldTags判断是否展示
const inVisibleFieldTagsList = ['contractOption', 'modificationLog', 'applicationUnitPrice', 'standardPrice', 'factoryPrice', 'executorUnitPrice', 'contractUnitPrice', 'approvedUnitPrice']

export const visibleFieldTags = (todoTask: todoTaskType | undefined, key: string) => {
	if (inVisibleFieldTagsList.includes(key)) {
		return !todoTask?.invisibleFieldTags?.includes(key)
	} else {
		return todoTask?.visibleFieldTags?.includes(key)
	}
}

export const formInputList = (dict: Record<string, any>, activePane: string) => {
	const inputList: Record<string, Schema> = {
		'1': {
			statusList: {
				title: '状态',
				widget: 'select',
				type: 'array',
				placeholder: '请选择状态',
				colon: false,
				props: {
					mode: 'multiple',
					maxTagCount: 'responsive',
					optionFilterProp: 'label',
					allowClear: true,
					options: dict.map.finance_price_application_status ?? []
				}
			},
			codeAllLike: {
				type: 'string',
				title: '价格单号',
				max: 100,
				widget: 'input',
				placeholder: '请输入价格单号',
				props: {
					allowClear: true
				}
			},
			priceCodeAllLike: {
				type: 'string',
				title: '价格编号',
				max: 100,
				widget: 'input',
				placeholder: '请输入价格编号',
				props: {
					allowClear: true
				}
			},
			advanceDeliveryApplicationStatusList: {
				type: 'string',
				title: '提前发货申请',
				widget: 'select',
				placeholder: '请选择提前发货申请状态',
				props: {
					mode: 'multiple',
					maxTagCount: 'responsive',
					optionFilterProp: 'label',
					allowClear: true,
					options: dict?.map?.finance_price_application_advance_delivery_application_status
				}
			},
			specialApproval: {
				type: 'string',
				title: '是否特批',
				widget: 'select',
				placeholder: '请选择是否特批',
				props: {
					allowClear: true,
					options: [
						{ label: '是', value: true },
						{ label: '否', value: false }
					]
				}
			},
			sceneTypeList: {
				type: 'string',
				title: '场景类型',
				widget: 'select',
				placeholder: '请选择场景类型',
				props: {
					mode: 'multiple',
					maxTagCount: 'responsive',
					optionFilterProp: 'label',
					allowClear: true,
					options: dict.map.finance_price_application_scene_type ?? []
				}
			},
			applicantNameAllLike: {
				title: '申请方',
				type: 'string',
				widget: 'input',
				max: 100,
				placeholder: '请输入申请方'
			},
			applicationTime: {
				title: '申请时间',
				type: 'array',
				widget: 'dateRange'
			},
			startTime: {
				title: '开始时间',
				type: 'array',
				widget: 'dateRange'
			},
			endTime: {
				title: '结束时间',
				type: 'array',
				widget: 'dateRange'
			},
			isFinished: {
				title: '是否完结',
				type: 'string',
				widget: 'select',
				placeholder: '请选择是否完结',
				props: {
					allowClear: true,
					options: [
						{ label: '是', value: true },
						{ label: '否', value: false }
					]
				}
			},
			searchBtn: {
				type: 'html',
				widget: 'searchBtnPage',
				fieldCol: 24,
			}
		},
		'2': {
			statusList: {
				title: '状态',
				widget: 'select',
				type: 'array',
				placeholder: '请选择状态',
				colon: false,
				props: {
					mode: 'multiple',
					maxTagCount: 'responsive',
					optionFilterProp: 'label',
					allowClear: true,
					options: dict.map.finance_price_application_extension_application_status ?? []
				}
			},
			applicationTime: {
				title: '申请时间',
				type: 'array',
				widget: 'dateRange'
			},
			codeAllLike: {
				type: 'string',
				title: '价格单号',
				widget: 'input',
				placeholder: '请输入价格单号',
				props: {
					allowClear: true
				}
			},
			priceCodeAllLike: {
				type: 'string',
				title: '价格编号',
				widget: 'input',
				placeholder: '请输入价格编号',
				props: {
					allowClear: true
				}
			},
			isEstimated: {
				type: 'string',
				title: '是否预估',
				widget: 'select',
				placeholder: '请选择是否预估',
				props: {
					allowClear: true,
					options: [
						{ label: '是', value: true },
						{ label: '否', value: false }
					]
				}
			},
			sceneTypeList: {
				type: 'string',
				title: '场景类型',
				widget: 'select',
				placeholder: '请选择场景类型',
				props: {
					mode: 'multiple',
					allowClear: true,
					options: dict.map.finance_price_application_scene_type ?? []
				}
			},
			applicantNameAllLike: {
				title: '价格申请方',
				type: 'string',
				widget: 'input',
				placeholder: '请输入申请方'
			},
			endTimeBeforeExtension: {
				title: '延期前有效期',
				type: 'array',
				widget: 'dateRange'
			},
			searchBtn: {
				type: 'html',
				widget: 'searchBtnPage',
				fieldCol: 24,
				width: '100%'
			}
		},
		'3': {
			statusList: {
				title: '状态',
				widget: 'select',
				type: 'array',
				placeholder: '请选择状态',
				colon: false,
				props: {
					mode: 'multiple',
					maxTagCount: 'responsive',
					optionFilterProp: 'label',
					allowClear: true,
					options: dict.map.finance_price_application_extension_application_status ?? []
				}
			},
			estimateStatusList: {
				type: 'string',
				title: '预估价状态',
				widget: 'select',
				placeholder: '请选择预估价状态	',
				props: {
					mode: 'multiple',
					maxTagCount: 'responsive',
					optionFilterProp: 'label',
					allowClear: true,
					options: dict?.map?.finance_price_application_status?.filter((i: { label: string }) => ['生效中', '已失效', '已禁用', '已作废'].includes(i.label))
				}
			},
			estimateDeliveryTime: {
				title: '预计发货时间',
				type: 'array',
				widget: 'dateRange'
			},
			applicationTime: {
				title: '申请时间',
				type: 'array',
				widget: 'dateRange'
			},
			codeAllLike: {
				type: 'string',
				title: '价格单号',
				widget: 'input',
				placeholder: '请输入价格单号',
				props: {
					allowClear: true
				}
			},
			priceCodeAllLike: {
				type: 'string',
				title: '价格编号',
				widget: 'input',
				placeholder: '请输入价格编号',
				props: {
					allowClear: true
				}
			},
			sceneTypeList: {
				type: 'string',
				title: '场景类型',
				widget: 'select',
				placeholder: '请选择场景类型',
				props: {
					mode: 'multiple',
					maxTagCount: 'responsive',
					optionFilterProp: 'label',

					allowClear: true,
					options: dict.map.finance_price_application_scene_type ?? []
				}
			},
			priceApplicationApplicantNameAllLike: {
				title: '价格申请方',
				type: 'string',
				widget: 'input',
				placeholder: '请输入价格申请方'
			},
			searchBtn: {
				type: 'html',
				width: '100%',
				widget: 'searchBtnPage',
				fieldCol: 24
			}
		}
	}
	return {
		type: 'object',
		colon: false,
		labelWidth: 95,
		column: 4,
		displayType: 'row',
		properties: inputList[activePane]
	}

	// inputList[activePane]
}

export const priceApplyTabs: Record<string, string> = {
	'1': 'prices',
	'2': 'extension',
	'3': 'advanceshipment'
}

export const getColumns = (typeConf: object, dict: Record<string, any>, data: DataType[], activePane: string) => {
	let num = 0
	let nature = false
	data?.map((i, index) => {
		let lenNum = 0
		i.nature === 2 ? (nature = true) : null
		const actionList = i.statusActionList ?? i.actionList ?? []
		actionList.map((e: string) => {
			if (getBtnJurisdiction(`/finance/price-apply/${priceApplyTabs[activePane]}/${operatePermiss[e]}`)) {
				e.length ? lenNum += (e.length * 14) + 16 : null
			}
		})
		lenNum > num ? (num = lenNum) : null
	})
	const tabsColums: Record<string, ColumnsType<DataType>> = {
		'1': [
			{
				title: '序号',
				dataIndex: 'id',
				width: '60px',
				fixed: true,
				render: (text: string, record: DataType, index: number) => <>{index + 1}</>
			},
			{
				title: '操作',
				fixed: true,
				width: num > 60 ? num + 20 : 60,
				render: (text: Array<string>, record: DataType) => {
					record.statusActionList?.sort((a, b) => {
						return bntList.indexOf(a) - bntList.indexOf(b)
					})
					return <Space>
						{record.statusActionList?.map((i: string, index: number) => {
							return getBtnJurisdiction(
								`/finance/price-apply/prices/${operatePermiss[i]}`
							) ? (
								<a
									key={index}
									style={{ color: ['禁用', '作废'].includes(i) ? '#F03C3C' : '#503FA6' }}
									onClick={() =>
										Object.values(typeConf)
											.find(e => e.title === i)
											?.fun(record, activePane)
									}
								>
									{i}
								</a>
							) : null
						})}
					</Space>
				}
			},
			{
				title: '状态',
				dataIndex: 'status',
				width: '150px',
				render: (text: number, record: DataType) => (
					<div>
						<span style={{ color: getOrderStatusColor(text), fontWeight: 'bold' }}>
							{dict?.finance_price_application_status[text]}
						</span>
						{text == 22 ? (
							<div style={{ fontSize: '12px', color: '#666666' }}>
								({showStringByLength(record.processInstanceName, 8)})
							</div>
						) : null}
					</div>
				)
			},
			{
				title: '产品线',
				width: '100px',
				dataIndex: 'productLineValue',
				render: (text: number, record: DataType) => dict?.commodity_product_line_value[text]
			},
			{
				title: <span>价格单号</span>,
				width: nature ? '170px' : '130px',
				dataIndex: 'code',
				render: (text: number, record: DataType) => (
					<div>
						{record.nature === 2 && (
							<span style={{ position: 'absolute' }} className={modules.estimatedTip}>
								预估
							</span>
						)}
						<span style={{ marginLeft: nature ? '40px' : '0px' }}>{text}</span>
					</div>
				)
			},
			{
				title: '价格编号',
				width: '190px',
				dataIndex: 'priceCode',
				render: (text: string, record: DataType) => (text ? text : '--')
			},
			{
				title: '延期申请',
				dataIndex: 'extensionStatus',
				width: 150,
				render: (text: number, record: DataType) => (
					<div>
						{
							record.extensionId ?
								<div>
									<div style={{ color: getOrderStatusColor(text), fontWeight: 'bold' }}>
										{dict?.finance_price_application_status[text]}
									</div>
									<div style={{ color: '#666666', fontSize: '12px' }}>
										{`(已申请: ${record.extensionApplicationCount ?? 0}次`}
									</div>
								</div> :
								'--'
						}
					</div>
				)
			},
			{
				title: <>
					<span>
						是否完结
					</span>
					<span style={{ marginLeft: '5px' }}>
						<Tooltip
							styles={{
								root: {
									maxWidth: '450px'
								},
								body: {
									color: '#333'
								}
							}}
							color="#fff"
							trigger='hover'
							arrow={{ pointAtCenter: false }}
							placement="top"
							title="完结：价格申请单所有商品可用数量=0"
						>
							<QuestionCircleOutlined />
						</Tooltip>
					</span>
				</>,
				width: '120px',
				dataIndex: 'isFinished',
				render: (text: string, record: DataType) => (text ? '是' : '否')
			},
			{
				title: '提前发货申请',
				dataIndex: 'advanceDeliveryApplicationStatus',
				width: '130px',
				render: (text: number, record: DataType) => text ?
					<span style={{ color: getOrderStatusColor(text), fontWeight: 'bold' }}>{dict?.finance_price_application_advance_delivery_application_status?.[text] ?? ''}</span>
					: '--'
			},
			{
				title: '特批',
				dataIndex: 'specialApproval',
				width: '60px',
				render: (text: string, record: DataType) => (text ? '是' : '否')
			},
			{
				title: '场景类型',
				width: '110px',
				dataIndex: 'sceneType',
				render: (text: number, record: DataType) => dict?.finance_price_application_scene_type[text]
			},
			{
				title: '申请方',
				width: '230px',
				dataIndex: 'applicantName',
				render: (text: string, record: DataType) => showStringByLength(text, 12)
			},
			{
				title: '申请时间',
				dataIndex: 'applicationTime',
				width: '180px',
				render: (_: any, record: DataType) => (
					<>{record.applicationTime ? dayjs(record.applicationTime).format('YYYY-MM-DD HH:mm:ss') : '--'}</>
				),
				sorter: (a: any, b: any) => {
					const aTime = +new Date(a.applicationTime)
					const bTime = +new Date(b.applicationTime)
					return aTime - bTime
				}
			},
			{
				title: '开始时间',
				dataIndex: 'startTime',
				width: '180px',
				render: (_: any, record: DataType) => (
					<>{record.startTime ? dayjs(record.startTime).format('YYYY-MM-DD HH:mm:ss') : '--'}</>
				),
				sorter: (a: any, b: any) => {
					const aTime = +new Date(a.startTime)
					const bTime = +new Date(b.startTime)
					return aTime - bTime
				}
			},
			{
				title: '结束时间',
				dataIndex: 'endTime',
				width: '180px',
				render: (_: any, record: DataType) => (
					<>{record.endTime ? dayjs(record.endTime).format('YYYY-MM-DD HH:mm:ss') : '--'}</>
				),
				sorter: (a: any, b: any) => {
					const aTime = +new Date(a.endTime)
					const bTime = +new Date(b.endTime)
					return aTime - bTime
				}
			},
			{
				title: '所属人',
				width: '120px',
				dataIndex: 'ownerName',
				render: (text: string, record: DataType) => showStringByLength(text, 5)
			},
			{
				title: '所属组织',
				width: '230px',
				dataIndex: 'ownerOrgName',
				render: (text: string, record: DataType) => showStringByLength(text, 12)
			}
		],
		'2': [
			{
				title: '序号',
				dataIndex: 'id',
				width: '60px',
				fixed: true,
				render: (text: string, record: DataType, index: number) => <>{index + 1}</>
			},
			{
				title: '操作',
				fixed: true,
				width: num > 60 ? num + 20 : 60,
				render: (text: Array<string>, record: DataType) => {
					return (
						<Space>
							{record.actionList?.map((i: string, index: number) => {
								return getBtnJurisdiction(
									`/finance/price-apply/${priceApplyTabs[activePane]}/${operatePermiss[i]}`
								) ? (
									<a
										key={index}
										style={{ color: '#503FA6' }}
										onClick={() =>
											Object.values(typeConf)
												.find(e => e.title === i)
												?.fun(record, activePane)
										}
									>
										{i}
									</a>
								) : null
							})}
						</Space>
					)
				}
			},
			{
				title: '状态',
				dataIndex: 'status',
				width: '150px',
				render: (text: number, record: DataType) => (
					<div>
						<span style={{ color: getExtensionStatusColor(text), fontWeight: 'bold' }}>
							{dict?.finance_price_application_extension_application_status[text]}
						</span>
						{text == 22 ? (
							<div style={{ fontSize: '12px', color: '#666666' }}>
								({showStringByLength(record.processInstanceName, 8)})
							</div>
						) : null}
					</div>
				)
			},
			{
				title: '延期时间(天)',
				dataIndex: 'extensionDays',
				width: '120px'
			},
			{
				title: '申请原因',
				width: '250px',
				dataIndex: 'applicationReason',
				render: (text: string, record: DataType) => <OverLine overLine={1}>{text}</OverLine>
			},
			{
				title: '补充合同',
				width: '300px',
				dataIndex: 'consultInfo',
				render: (text: string, record: any) => {
					if ([1, 3].includes(record?.sceneType ?? 0)) {
						return '--'
					} else if (record?.supplementaryContractOption == 3) {
						return <div style={{ color: '#9D9D9D', fontWeight: 'bold' }}>{'已有合同'}</div>
					} else {
						if (record?.supplementaryContractOption == 1) { // 关联合同
							return <div style={{ display: 'flex' }}>
								<span style={{ color: '#9D9D9D', fontWeight: 'bold', marginRight: '4px' }}>关联合同:</span>
								<Typography.Link
									onClick={async () => {
										const systemToken = await getSystemToken(2)
										crossSystem(
											'crm',
											systemToken.data,
											{
												path: '/contract/contract-manage/contract-detail',
												options: {
													state: { id: record.contractId ?? 0 }
												}
											}
										)
									}}
								>{showStringByLength(record.contractName, 12)}</Typography.Link>
							</div>
						} else {
							return <div style={{ display: 'flex' }}>
								<span style={{ color: '#9D9D9D', fontWeight: 'bold', marginRight: '4px' }}>合同文件: </span>
								<ShowLineUpload
									value={record.contractFileVO}
									width={200}
									len={8}
								></ShowLineUpload>
							</div>
						}
					}
				}
			},
			{
				title: '申请人',
				dataIndex: 'applicantName',
				width: '120px',
				render: (text: string, record: DataType) => showStringByLength(record.applicantName, 5)
			},
			{
				title: '申请时间',
				dataIndex: 'applicationTime',
				width: '180px',
				render: (_: any, record: DataType) => (
					<>{record.applicationTime ? dayjs(record.applicationTime).format('YYYY-MM-DD HH:mm:ss') : '--'}</>
				),
				sorter: (a: any, b: any) => {
					const aTime = +new Date(a.applicationTime)
					const bTime = +new Date(b.applicationTime)
					return aTime - bTime
				}
			},
			{
				title: <span>价格单号</span>,
				width: nature ? '170px' : '130px',
				dataIndex: 'code',
				render: (text: number, record: DataType) => (
					<div>
						{record.nature === 2 && (
							<span style={{ position: 'absolute' }} className={modules.estimatedTip}>
								预估
							</span>
						)}
						<span style={{ marginLeft: nature ? '40px' : '0px' }}>
							{text}
						</span>
					</div>
				)
			},
			{
				title: '价格编号',
				width: '190px',
				dataIndex: 'priceCode',
				render: (text: string, record: DataType) => <a onClick={() => {
					Object.values(typeConf)
						.find(e => e.title === '价格单号')
						?.fun(record, 'look')
				}}>{text ? text : '--'}</a>
			},
			{
				title: '批复日期',
				dataIndex: 'approvedDate',
				width: '190px',
				render: (_: any, record: any) => <>
					{record.approvedDate ? dayjs(record.approvedDate).format('YYYY-MM-DD HH:mm:ss') : '--'}
				</>,
				sorter: (a: any, b: any) => {
					const aTime = +new Date(a.approvedDate)
					const bTime = +new Date(b.approvedDate)
					return aTime - bTime
				}
			},
			{
				title: '延期前有效期',
				dataIndex: 'endTimeBeforeExtension',
				width: '190px',
				render: (_: any, record: DataType) => (
					<>
						{record.endTimeBeforeExtension
							? dayjs(record.endTimeBeforeExtension).format('YYYY-MM-DD HH:mm:ss')
							: '--'}
					</>
				),
				sorter: (a: any, b: any) => {
					const aTime = +new Date(a.endTimeBeforeExtension)
					const bTime = +new Date(b.endTimeBeforeExtension)
					return aTime - bTime
				}
			},
			{
				title: '已延期次数',
				width: '110px',
				dataIndex: 'extendTimes',
			},
			{
				title: '场景类型',
				width: '110px',
				dataIndex: 'sceneType',
				render: (text: number, record: DataType) => dict?.finance_price_application_scene_type[text]
			},
			{
				title: '价格申请方',
				width: '220px',
				dataIndex: 'priceApplicationApplicantName',
				render: (text: string, record: DataType) => showStringByLength(text, 12)
			},
			{
				title: '项目编号',
				width: '130px',
				dataIndex: 'projectCode',
			},
			{
				title: '项目名称',
				width: '180px',
				dataIndex: 'projectName',
				render: (text: string, record: DataType) => showStringByLength(text, 12)
			},
			{
				title: '战略项目编号',
				width: '130px',
				dataIndex: 'strategicProjectCode',
			},
			{
				title: '战略项目名称',
				width: '180px',
				dataIndex: 'strategicProjectName',
				render: (text: string, record: DataType) => showStringByLength(text, 12)
			},
		],
		'3': [
			{
				title: '序号',
				dataIndex: 'id',
				width: '60px',
				fixed: true,
				render: (text: string, record: DataType, index: number) => <>{index + 1}</>
			},
			{
				title: '操作',
				fixed: true,
				width: num > 60 ? num + 20 : 60,
				render: (text: Array<string>, record: DataType) => {
					return (
						<Space>
							{record.statusActionList?.map((i: string, index: number) => {
								return getBtnJurisdiction(
									`/finance/price-apply/${priceApplyTabs[activePane]}/${operatePermiss[i]}`
								) ? (
									<a
										key={index}
										style={{ color: ['禁用', '作废'].includes(i) ? '#F03C3C' : '#503FA6' }}
										onClick={() =>
											Object.values(typeConf)
												.find(e => e.title === i)
												?.fun(record, activePane)
										}
									>
										{i}
									</a>
								) : null
							})}
						</Space>
					)
				}
			},
			{
				title: '状态',
				dataIndex: 'status',
				width: '150px',
				render: (text: number, record: DataType) => (
					<div>
						<span style={{ color: getExtensionStatusColor(text), fontWeight: 'bold' }}>
							{dict?.finance_price_application_advance_delivery_application_status[text]}
						</span>
						{text == 22 ? (
							<div style={{ fontSize: '12px', color: '#666666' }}>
								({showStringByLength(record.processInstanceName, 8)})
							</div>
						) : null}
					</div>
				)
			},
			{
				title: '预估价状态',
				dataIndex: 'estimateStatus',
				width: '120px',
				render: (text: number, record: DataType) => (
					<div>
						<span style={{ color: getOrderStatusColor(text), fontWeight: 'bold' }}>
							{text ? dict?.finance_price_application_status[text] : '--'}
						</span>
					</div>
				)
			},
			{
				title: '预计发货时间',
				dataIndex: 'estimateDeliveryTime',
				width: '180px',
				render: (_: any, record: DataType) => (
					<>
						{record.estimateDeliveryTime
							? dayjs(record.estimateDeliveryTime).format('YYYY-MM-DD HH:mm:ss')
							: '--'}
					</>
				),
				sorter: (a: any, b: any) => {
					const aTime = +new Date(a.estimateDeliveryTime)
					const bTime = +new Date(b.estimateDeliveryTime)
					return aTime - bTime
				}
			},
			{
				title: '申请原因',
				width: '250px',
				dataIndex: 'applicationReason',
				render: (text: string, record: DataType) => <OverLine overLine={1}>{text}</OverLine>
			},
			{
				title: '申请人',
				dataIndex: 'applicantName',
				width: '120px',
				render: (text: string, record: DataType) => showStringByLength(record.applicantName, 5)
			},
			{
				title: '申请时间',
				dataIndex: 'applicationTime',
				width: '180px',
				render: (_: any, record: DataType) => (
					<>{record.applicationTime ? dayjs(record.applicationTime).format('YYYY-MM-DD HH:mm:ss') : '--'}</>
				),
				sorter: (a: any, b: any) => {
					const aTime = +new Date(a.applicationTime)
					const bTime = +new Date(b.applicationTime)
					return aTime - bTime
				}
			},
			{
				title: <span>价格单号</span>,
				width: nature ? '170px' : '130px',
				dataIndex: 'code',
				render: (text: number, record: DataType) => (
					<div>
						{record.nature === 2 && (
							<span style={{ position: 'absolute' }} className={modules.estimatedTip}>
								预估
							</span>
						)}
						<a
							style={{ marginLeft: nature ? '40px' : '0px', color: '#503FA6' }}
							onClick={() => {
								Object.values(typeConf)
									.find(e => e.title === '价格单号')
									?.fun(record, 'look')
							}}
						>
							{text}
						</a>
					</div>
				)
			},
			{
				title: '价格编号',
				width: '190px',
				dataIndex: 'priceCode',
				render: (text: string, record: DataType) => (text ? text : '--')
			},
			{
				title: '场景类型',
				width: '110px',
				dataIndex: 'sceneType',
				render: (text: number, record: DataType) => dict?.finance_price_application_scene_type[text]
			},
			{
				title: '价格申请方',
				width: '220px',
				dataIndex: 'priceApplicationApplicantName',
				render: (text: string, record: DataType) => showStringByLength(text, 12)
			}
		]
	}
	return tabsColums[activePane]
}
export enum ModalTypeEnum {
	SELECT = 'SELECT', // 选择确认
	DELETE = 'DELETE', //  删除
	BATCH_DEL = 'BATCH_DEL', //  批量删除
	OPERATE_FAIL = 'OPERATE_FAIL', //  操作失败
	SUBMIT = 'SUBMIT', //  提交确认
	ENABLE = 'ENABLE', //  启用确认
	DISABLE = 'DISABLE', // 禁用确认
	CANCEL = 'CANCEL', //  作废确认
	NEW_BATCH_DEL = 'NEW_BATCH_DEL', // 批量调价
	OPERATE_FAIL_TABLE = 'OPERATE_FAIL_TABLE', // 操作失败
	NEW_OPERATE_FAIL_TABLE = 'NEW_OPERATE_FAIL_TABLE',
	RESULT = 'RESULT', // 批量操作结果
	CURRENT = 'CURRENT', // 通用提示
}

export const textAlignEnd = (val: JSX.Element | string, align?: boolean) => (
	<div style={{ textAlign: align ? 'left' : 'right' }}>{val}</div>
)

const getCol = ({
	state,
	changeValues,
	changeStatus,
	toNavigate,
	inputOnBlur,
	dict,
	detail,
	todoTask,
	rowSelect,
	getWidth
}: TabColumnsProps) => {
	return {
		col_0: [],
		col_1: {
				title: '序号',
				width: 70,
				render: (text: string, record: Item, index: number) => (
					<div style={{ wordWrap: 'break-word', wordBreak: 'break-word', }}>
						{index + 1}
					</div>
				)
			},
		col_2: {
			// 状态
			title: '操作',
			width: 100,
			dataIndex: 'status',
			render: (text: number, record: Item) => {
				return (
					<Switch
						size="small"
						// style={{ backgroundColor: '#45af2e' }}
						disabled={![70, 33, 68].includes(detail?.status ?? 0)}
						checked={text === 95}
						checkedChildren="已启用"
						unCheckedChildren="已禁用"
						onChange={val => changeStatus && changeStatus(val, record)}
					/>
				)
			}
		},
		col_3: {
			// 关联订单
			title: '关联订单',
			width: 170,
			dataIndex: 'orderInfoCode',
			render: (text: string, record: Item) => text ?? '--'
		},
		col_4: {
			// 关联报价单
			title: '关联报价单',
			width: 170,
			dataIndex: 'quotationCode',
			render: (text: string, record: Item) => text ?? '--'
		},
		col_5: {
				title: '商品型号',
				width: 160,
				dataIndex: 'commodityModel',
				render: (text: string, record: Item) => (text ? text : '--')
			},
		col_6: {
				title: '商品编码',
				width: 170,
				dataIndex: 'commodityCode',
				render: (text: string, record: Item) => (text ? text : '--')
			},
		col_7: {
				title: '规格',
				width: 170,
				render: (text: string, record: any) => {
					let tit = ''
					if (record.propertyList) {
						record.propertyList?.map(
							(i: { propertyName: string; propertyValue: string }, index: number) => {
								tit += record.propertyList?.[index + 1]
									? `${i.propertyName} : ${i.propertyValue},`
									: `${i.propertyName} : ${i.propertyValue}`
							}
						)
					}
					if (record.propertyPairVOList) {
						record.propertyPairVOList?.map((i: { propertyName: string; value: string }, index: number) => {
							tit += record.propertyPairVOList?.[index + 1]
								? `${i.propertyName} : ${i.value},`
								: `${i.propertyName} : ${i.value}`
						})
					}
					if (record.commodityPropertyPairList) {
						record.commodityPropertyPairList?.map((i: { name: string; value: string }, index: number) => {
							tit += record.commodityPropertyPairList?.[index + 1]
								? `${i.name} : ${i.value},`
								: `${i.name} : ${i.value}`
						})
					}
					return record.propertyList?.length > 0 ||
						record.propertyPairVOList?.length > 0 ||
						record.commodityPropertyPairList?.length > 0 ? (
						<Tooltip
							styles={{
								root: {
									minWidth: '300px',
									maxWidth: '450px'
								},
								body: {
									color: '#333'
								}
							}}
							placement="topLeft"
							title={
								<div style={{ padding: '12px' }}>
									<div>{record.displayName}</div>
									<div style={{ borderBottom: '1px solid #e6e6e6', margin: '8px 0' }}></div>
									<div>{tit}</div>
								</div>
							}
							color="#fff"
						>
							{record.displayName?.length > 12
								? `${record.displayName.slice(0, 12)}...`
								: record.displayName}
						</Tooltip>
					) : (
						'--'
					)
				}
			},
		col_8: {
				title: '生产用编码',
				width: 170,
				dataIndex: 'productionCode',
				render: (text: string, record: Item) => <span >
					<span style={{ marginRight: '6px' }}>{text ? text : '--'}</span>
					{
						(pricePathNameList.includes(window?.location?.pathname?.toString() ?? '')
							|| (['approve', 'ASapprove'].includes(state?.type) && detail?.nature === 1))
							&& (record.productionScheduleCode && text && record.productionScheduleCode !== record.productionCode) ?
							<span className={modules.productionCodeTooltip} style={{ display: 'inline-block', width: '60px', color: '#F1761C' }}>
								<Tooltip
									title={`原编码: ${record.productionScheduleCode}`}
									color="#ECECEC"
									classNames={{ root: modules.productionCodeTooltip, }}
									styles={{
										body: { color: '#333',width: '300px' },
									}}>
									<ExclamationCircleOutlined color='#F1761C' />
									<span style={{ marginLeft: '4px' }}>已变更</span>
								</Tooltip>
							</span>
							: null
					}
				</span>
			},
		col_9: {
				title: '单位',
				width: 70,
				dataIndex: 'unit'
			},
		col_10: {
				title: '是否标品',
				width: 100,
				dataIndex: 'attribute',
				render: (text: number) => (
					<span style={{ color: text == 1 ? '#503FA6' : '#F1761C', fontWeight: 'bold' }}>
						{dict?.commodity_attribute[text] ?? ''}
					</span>
				)
			},
		col_11: {
			// 是否定制
			title: '是否定制',
			width: 100,
			dataIndex: 'isCustomizable',
			render: (text: boolean, record: any) => {
				const showCustomize = _.isBoolean(record?.isCustomizable) || _.isBoolean(record?.customization) || _.isBoolean(record?.isCustomize) || _.isNumber(record?.isCustomize)
				const customize = record?.isCustomizable || record?.customization || record?.isCustomize
				return showCustomize ? customize ? '定制' : '非定制' : '--'
			}
		},
		col_12: {
				title: '使用政策',
				width: 100,
				dataIndex: 'policyPriceName',
				render: (text: string) => (text ? showStringByLength(text, 6) : '--')
			},
		col_13: {
				title: '政策单价(元)',
				width: 170,
				dataIndex: 'policyPrice',
				align: 'right',
				render: (text: string, record: Item) => {
					return text ? `${lodashToFixed(text)}` : '--'
				}
			},
		col_14: {
			// 是否标品
			title: '是否标品',
			width: 100,
			dataIndex: 'attribute',
			render: (text: number) => (
				<span style={{ color: '#503FA6', fontWeight: 'bold' }}>{dict?.commodity_attribute[text] ?? ''}</span>
			)
		},
		col_15: {
				title: '申请单价(元)',
				width: 130,
				align: 'right',
				dataIndex: 'applicationUnitPrice',
				render: (text: string, record: Item) => <div>{text ? `${lodashToFixed(text)}` : '--'}</div>
			},
		col_16: {
				title: '申请数量',
				width: 145,
				total: true,
				align: 'right',
				dataIndex: 'applicationQuantity',
				render: (text: string, record: Item) => <div>{text ?? '--'}</div>
			},
		col_17: {
				title: '申请总额(元)',
				width: 120,
				total: true,
				align: 'right',
				dataIndex: 'totalPrice',
				render: (text: number, record: Item) => {
					const val =
						record.applicationUnitPrice && record.applicationQuantity
							? Number(record.applicationUnitPrice) * Number(record.applicationQuantity)
							: 0
					return <div>{val ? `${lodashToFixed(val)}` : '--'}</div>
				}
			},
		col_18: {
				title: '批复数量',
				width: 120,
				total: true,
				align: 'right',
				dataIndex: 'approvedQuantity',
				render: (text: string, record: Item) => <div>{text ?? '--'}</div>
			},
		col_19: {
				title: '批复单价(元)',
				width: 120,
				align: 'right',
				dataIndex: 'approvedUnitPrice',
				render: (text: string, record: Item) => <div>{text ? `${lodashToFixed(text)}` : '--'}</div>
			},
		col_20: {
				title: '批复总额(元)',
				width: 120,
				total: true,
				align: 'right',
				dataIndex: 'totalApproved',
				render: (text: string, record: Item) => {
					const num = Number(record.approvedUnitPrice) * Number(record.approvedQuantity)
					return <div>{num ? `${lodashToFixed(num)}` : '--'}</div>
				}
			},
		col_21: {
			title: textAlignEnd('浮动点位(基于基准价)'),
			width: 185,
			dataIndex: 'price',
			total: true,
			align: 'right',
			render: (text: string, record: Item) => {
				const num =
					Number(record.applicationUnitPrice) && Number(record.standardPrice)
						? ((Number(record.applicationUnitPrice) - Number(record.standardPrice)) /
							Number(record.standardPrice)) *
						100
						: NaN
				// 非定制有基准价
				return !(record.isCustomizable || record.customization || record.isCustomize) && record.standardPrice
					? !isNaN(num)
						? `${lodashToFixed(num)}%(${lodashToFixed(record.standardPrice)})`
						: `--(${lodashToFixed(record.standardPrice)})`
					: '--'
			}
		},
		col_22: {
				title: '已用数量',
				width: 100,
				align: 'right',
				dataIndex: 'usedQty',
				total: true,
				render: (text: number, record: Item) => <div>{text > 0 ? text : 0}</div>
			},
		col_23: {
				title: '可用数量',
				width: 100,
				align: 'right',
				dataIndex: 'usedQtys',
				total: true,
				render: (text: number, record: Item) => {
					const num =
						detail?.nature === 1
							? record.approvedQuantity - record.usedQty
							: detail?.nature === 2
								? record.applicationQuantity - record.usedQty
								: 0
					return num
				}
			},
		col_24: {
				title: '批复提货方单价(元)',
				width: 160,
				align: 'right',
				dataIndex: 'approvedConsignorUnitPrice',
				render: (text: string, record: Item) => <div>{text ? `${lodashToFixed(text)}` : '--'}</div>
			},
		col_25: {
				title: '批复提货方总额(元)',
				width: 160,
				total: true,
				align: 'right',
				dataIndex: 'totalApprovedConsignorUnitPrice',
				render: (text: string, record: Item) => {
					const num = Number(record.approvedConsignorUnitPrice) * Number(record.approvedQuantity)
					return <div>{num ? `${lodashToFixed(num)}` : '--'}</div>
				}
			},
		col_26: {
				title: '提货方单价(元)',
				width: 140,
				align: 'right',
				dataIndex: 'consignorUnitPrice',
				render: (text: string, record: Item) => <div>{text ? `${lodashToFixed(text)}` : '--'}</div>
			},
		col_27: {
				title: '提货方总额(元)',
				width: 140,
				total: true,
				align: 'right',
				dataIndex: 'totalConsignorUnitPrice',
				render: (text: string, record: Item) => {
					const num = Number(record.consignorUnitPrice) * Number(record.applicationQuantity)
					return <div>{num ? `${lodashToFixed(num)}` : '--'}</div>
				}
			},
		col_28: {
				title: '执行方单价(元)',
				width: 140,
				align: 'right',
				dataIndex: 'executorUnitPrice',
				render: (text: string, record: Item) => <div>{text ? `${lodashToFixed(text)}` : '--'}</div>
			},
		col_29: {
				title: '执行方总额(元)',
				width: 140,
				align: 'right',
				total: true,
				dataIndex: 'totalExecutorUnitPrice',
				render: (text: string, record: Item) => {
					const num = Number(record.executorUnitPrice) * Number(record.applicationQuantity)
					return <div>{num ? `${lodashToFixed(num)}` : '--'}</div>
				}
			},
		col_30: { // 调整单价(元)
			title: (
				<span>
					<span className={(todoTask?.editableFieldTags?.includes('adjustPrice') && todoTask?.taskId) ? modules.span : ''}></span>
					调整单价(元)
				</span>
			),
			width: 145,
			dataIndex: 'adjustPrice',
			align: `${(todoTask?.editableFieldTags?.includes('adjustPrice') && todoTask?.taskId) ? 'center' : 'right'}`,
			editTable: (todoTask?.editableFieldTags?.includes('adjustPrice') && todoTask?.taskId),
			render: (text: string, record: Item) => text ? `${lodashToFixed(text)}` : '--'
		},
		col_31: { // 调整总额(元
			title: '调整总额(元)',
			width: 135,
			dataIndex: 'totalAdjustPrice',
			align: 'right',
			total: true,
			render: (text: string, record: Item) => {
				const num = Number(record.adjustPrice) * Number(record.applicationQuantity)
				return <div style={{}}>{num ? `${lodashToFixed(num)}` : '--'}</div>
			}
		},
		col_32: {
				title: textAlignEnd('调整点位(基于基准价)'),
				width: 185,
				dataIndex: 'adjustPoint',
				align: 'right',
				total: true,
				render: (text: string, record: Item) => {
					const num =
						Number(record.adjustPrice) && Number(record.standardPrice)
							? ((Number(record.adjustPrice) - Number(record.standardPrice)) /
								Number(record.standardPrice)) *
							100
							: NaN
					return record.standardPrice
						? !isNaN(num)
							? `${lodashToFixed(num)}%(${lodashToFixed(record.standardPrice)})`
							: `--(${lodashToFixed(record.standardPrice)})`
						: '--'
				}
			},
		col_33: {// 预估单价
			title: (
				<span>
					<span className={(todoTask?.editableFieldTags?.includes('estimatedUnitPrice') && todoTask?.taskId) || ['estimatedPrice', 'editEstimatedPrice'].includes(state?.type) ? modules.span : ''}></span>
					预估单价(元)
				</span>
			),
			width: 145,
			align: 'center',
			dataIndex: 'estimatedPrice',
			editTable: (todoTask?.editableFieldTags?.includes('estimatedUnitPrice') && todoTask?.taskId) || ['estimatedPrice', 'editEstimatedPrice'].includes(state?.type),
			render: (text: string, record: Item) => text ? `${lodashToFixed(text)}` : '--'
		},
		col_34: { // 预估总额
			title: '预估总额(元)',
			width: 135,
			dataIndex: 'totalEstimatedPrice',
			align: 'right',
			total: true,
			render: (text: string, record: Item) => {
				const num = Number(record.estimatedPrice) * Number(record.applicationQuantity)
				return <div>{num ? `${lodashToFixed(num)}` : '--'}</div>
			}
		},
		col_35: {
				title: textAlignEnd('预估点位(基于基准价)'),
				width: 185,
				dataIndex: 'adjustEstimatedPrice',
				align: 'right',
				total: true,
				render: (text: string, record: Item) => {
					const num =
						Number(record.estimatedPrice) && Number(record.estimatedStandardPrice)
							? ((Number(record.estimatedPrice) - Number(record.estimatedStandardPrice)) /
								Number(record.estimatedStandardPrice)) *
							100
							: NaN
					return record.estimatedStandardPrice
						? !isNaN(num)
							? `${lodashToFixed(num)}%(${lodashToFixed(record.estimatedStandardPrice)})`
							: `--(${lodashToFixed(record.estimatedStandardPrice)})`
						: '--'
				}
			},
		col_36: {
				title: '预估提货方单价(元)',
				width: 160,
				align: 'right',
				dataIndex: 'estimatedConsignorUnitPrice',
				render: (text: string, record: Item) => <div>{text ? `${lodashToFixed(text)}` : '--'}</div>
			},
		col_37: {
				title: '预估提货方总额(元)',
				width: 160,
				total: true,
				align: 'right',
				dataIndex: 'totalEstimatedConsignorUnitPrice',
				render: (text: string, record: Item) => {
					const num = Number(record.estimatedConsignorUnitPrice) * Number(record.applicationQuantity)
					return <div>{num ? `${lodashToFixed(num)}` : '--'}</div>
				}
			},
		col_38: {
				title: '合同单价(元)',
				width: 140,
				align: 'right',
				dataIndex: 'contractUnitPrice',
				render: (text: string, record: Item) => <div>{text ? `${lodashToFixed(text)}` : '--'}</div>
			},
		col_39: {
				title: '合同总额(元)',
				width: 160,
				total: true,
				align: 'right',
				dataIndex: 'totalContractPrice',
				render: (text: string, record: Item) => {
					const num = Number(record.contractUnitPrice) * Number(record.applicationQuantity)
					return <div>{num ? `${lodashToFixed(num)}` : '--'}</div>
				}
			},
		col_40: {
				title: '相近机型型号',
				width: 160,
				dataIndex: 'similarModel',
				editTable: ['approve'].includes(state?.type) && detail?.nature === 1 && todoTask?.editableFieldTags?.includes('similarModel'),
				render: (text: string, record: any) => text ?? '--'
			},
		col_41: {
				title: '相近机型编码',
				width: 160,
				dataIndex: 'similarCode',
				editTable: ['approve'].includes(state?.type) && detail?.nature === 1 && todoTask?.editableFieldTags?.includes('similarCode'),
				render: (text: string, record: any) => text ?? '--'
			},
		col_42: {
				title: (
					<span>
						<span
							className={
								todoTask?.editableFieldTags?.includes('declarationType') && todoTask?.taskId
									? modules.span
									: ''
							}
						></span>
						申报类型
					</span>
				),
				width: 152,
				dataIndex: 'declarationType',
				align: `${todoTask?.editableFieldTags?.includes('declarationType') && todoTask?.taskId ? 'center' : 'left'}`,
				editTable: (todoTask?.editableFieldTags?.includes('declarationType') && todoTask?.taskId),
				render: (text: string, record: Item) => text ? `${dict?.finance_price_application_declaration_type?.[text.toString()]}` : '--'
			},
		col_43: {
				title: <span>资源品类</span>,
				width: 152,
				dataIndex: 'resourceCategory',
				align: `${todoTask?.editableFieldTags?.includes('resourceCategory') && todoTask?.taskId ? 'center' : 'left'}`,
				editTable: (todoTask?.editableFieldTags?.includes('resourceCategory') && todoTask?.taskId),
				render: (text: string, record: Item) => text ? `${dict?.finance_price_application_resource_category?.[text.toString()]}` : '--'
			},
		col_44: {
			title: '询价单号',
			width: 200,
			dataIndex: 'consultCode',
			render: (text: string, record: Item) => {
				return record.consultCode ? (
					<Typography.Link
						onClick={async () => {
							toNavigate && toNavigate({ id: record.consultId, type: 7 })
						}}
					>
						{record.consultCode}
					</Typography.Link>
				) : (
					'--'
				)
			}
		},
		col_45: {
			// 浮动点位
			title: textAlignEnd('浮动点位(基于采购价)'),
			width: 185,
			dataIndex: 'purchasePrice',
			total: true,
			align: 'right',
			render: (text: string, record: Item) => {
				const price = record.formalPurchasePrice
				const num =
					Number(record.applicationUnitPrice) && Number(price)
						? ((Number(record.applicationUnitPrice) - Number(price)) / Number(price)) * 100
						: NaN
				// 非定制有基准价
				const val = price
					? !isNaN(num)
						? `${lodashToFixed(num)}%(${lodashToFixed(price)})`
						: `--(${lodashToFixed(price)})`
					: '--'
				return val
			}
		},
		col_46: {
			// 浮动点位
			title: textAlignEnd('浮动点位(基于出厂价)'),
			width: 185,
			dataIndex: 'factoryPrice',
			total: true,
			align: 'right',
			render: (text: string, record: Item) => {
				const price = record.formalFactoryPrice
				const num =
					Number(record.applicationUnitPrice) && Number(price)
						? ((Number(record.applicationUnitPrice) - Number(price)) / Number(price)) * 100
						: NaN
				// 非定制有基准价
				const val = price
					? !isNaN(num)
						? `${lodashToFixed(num)}%(${lodashToFixed(price)})`
						: `--(${lodashToFixed(price)})`
					: '--'
				return val
			}
		},
		col_47: {
				title: textAlignEnd('预估点位(基于采购价)'),
				width: 185,
				dataIndex: 'adjustEstimatedPurchasePrice',
				total: true,
				align: 'right',
				render: (text: string, record: any) => {
					const price = ['ASapprove'].includes(state?.type) ? record.estimatePurchasePrice :
						detail?.nature === 1 || state?.type === 'editEstimatedPrice'
							? record.formalPurchasePrice
							: record.estimatePurchasePrice
					const num =
						Number(record.estimatedPrice) && Number(price)
							? ((Number(record.estimatedPrice) - Number(price)) / Number(price)) * 100
							: NaN
					const val = price
						? !isNaN(num)
							? `${lodashToFixed(num)}%(${lodashToFixed(price)})`
							: `--(${lodashToFixed(price)})`
						: '--'
					return val
				}
			},
		col_48: {
				title: textAlignEnd('预估点位(基于出厂价)'),
				width: 185,
				dataIndex: 'adjustEstimatedFactoryPrice',
				total: true,
				align: 'right',
				render: (text: string, record: any) => {
					const price = ['ASapprove'].includes(state?.type) ? record.estimateFactoryPrice :
						detail?.nature === 1 || state?.type === 'editEstimatedPrice'
							? record.formalFactoryPrice
							: record.estimateFactoryPrice
					const num =
						Number(record.estimatedPrice) && Number(price)
							? ((Number(record.estimatedPrice) - Number(price)) / Number(price)) * 100
							: NaN
					const val = price
						? !isNaN(num)
							? `${lodashToFixed(num)}%(${lodashToFixed(price)})`
							: `--(${lodashToFixed(price)})`
						: '--'
					return val
				}
			},
		col_49: {
				title: textAlignEnd('调整点位(基于采购价)'),
				width: 185,
				dataIndex: 'adjustPointPurchasePrice',
				total: true,
				align: 'right',
				render: (text: string, record: Item) => {
					const price = ['add'].includes(state?.type)
						? record.purchasePrice
						: detail?.nature === 1
							? record.formalPurchasePrice
							: record.estimatePurchasePrice
					const num =
						Number(record.adjustPrice) && Number(price)
							? ((Number(record.adjustPrice) - Number(price)) / Number(price)) * 100
							: NaN
					const val = price
						? !isNaN(num)
							? `${lodashToFixed(num)}%(${lodashToFixed(price)})`
							: `--(${lodashToFixed(price)})`
						: '--'
					return val
				}
			},
		col_50: {
				title: textAlignEnd('调整点位(基于出厂价)'),
				width: 185,
				dataIndex: 'adjustPointFactoryPrice',
				total: true,
				align: 'right',
				render: (text: string, record: Item) => {
					const price = ['add'].includes(state?.type)
						? record.factoryPrice
						: detail?.nature === 1
							? record.formalFactoryPrice
							: record.estimateFactoryPrice
					const num =
						Number(record.adjustPrice) && Number(price)
							? ((Number(record.adjustPrice) - Number(price)) / Number(price)) * 100
							: NaN
					const val = price
						? !isNaN(num)
							? `${lodashToFixed(num)}%(${lodashToFixed(price)})`
							: `--(${lodashToFixed(price)})`
						: '--'
					return val
				}
			},
		col_51: {
				title: textAlignEnd('调整差价(元)(相比申请单价)'),
				width: 215,
				dataIndex: 'adjustDifferenceApplicationUnitPrice',
				align: 'right',
				render: (text: string, record: any) => {
					const price = Number(record.adjustPrice) > 0 ? Number(record.adjustPrice) - Number(record.applicationUnitPrice) : 0
					const val = price !== 0 ? `${price > 0 ? '+' : ''}${lodashToFixed(price)}` : '--'
					return <span style={{ color: val === '--' ? '#000000' : price > 0 ? '#45AF2E' : '#F03C3C' }}>{val}</span>
				}
			},
		col_52: {
				title: textAlignEnd('调整点位(基于申请单价)'),
				width: 195,
				dataIndex: 'adjustApplicationUnitPrice',
				total: true,
				align: 'right',
				render: (text: string, record: any) => {
					const num = Number(record.adjustPrice) ? ((Number(record.adjustPrice) - Number(record.applicationUnitPrice)) / Number(record.applicationUnitPrice)) * 100 : NaN
					const val = !isNaN(num) ? `${lodashToFixed(num)}%(${lodashToFixed(record.applicationUnitPrice)})` : `--(${lodashToFixed(record.applicationUnitPrice)})`
					return val
				}
			},
		col_53: {
				title: textAlignEnd('预估差额(元)(相比申请单价)'),
				width: 215,
				dataIndex: 'estimatedDifferenceApplicationUnitPrice',
				align: 'right',
				render: (text: string, record: any) => {
					const price = Number(record.estimatedPrice) > 0 ? Number(record.estimatedPrice) - Number(record.applicationUnitPrice) : 0
					const val = getNumberSymbol(price)
					return val
				}
			},
		col_54: {
				title: textAlignEnd('预估点位(基于申请单价)'),
				width: 195,
				dataIndex: 'estimatedApplicationUnitPrice',
				total: true,
				align: 'right',
				render: (text: string, record: any) => {
					const num = Number(record.estimatedPrice) && Number(record.applicationUnitPrice) ? ((Number(record.estimatedPrice) - Number(record.applicationUnitPrice)) / Number(record.applicationUnitPrice)) * 100 : NaN
					const val = record.estimatedPrice ? !isNaN(num) ? `${lodashToFixed(num)}%(${lodashToFixed(record.applicationUnitPrice)})` : `--(${lodashToFixed(record.applicationUnitPrice)})` : '--'
					return val
				}
			},
		col_55: {
				title: textAlignEnd('调整差额(元)(相比申请总额)'),
				width: 215,
				dataIndex: 'totalAdjustPriceAndPrice',
				total: true,
				align: 'right',
				render: (text: string, record: any) => {
					const price = record.adjustPrice && record.applicationUnitPrice ? (Number(record.adjustPrice) - Number(record.applicationUnitPrice)) * Number(record.applicationQuantity) : 0
					const val = price !== 0 ? `${price > 0 ? '+' : ''}${lodashToFixed(price)}` : '--'
					return <span style={{ color: price === 0 ? '#000000' : price > 0 ? '#45AF2E' : '#F03C3C' }}>{val}</span>
				}
			},
		col_56: { // 定价单价(元)
			title: (
				<span>
					<span className={todoTask?.editableFieldTags?.includes('fixedUnitPrice') ? modules.span : ''}></span>定价单价(元)
				</span >
			),
			width: 160,
			dataIndex: 'fixedUnitPrice',
			align: `${todoTask?.editableFieldTags?.includes('fixedUnitPrice') ? 'center' : 'right'}`,
			editTable: todoTask?.editableFieldTags?.includes('fixedUnitPrice'),
			render: (text: string, record: any) => text ? lodashToFixed(text) : '--'
		},
		col_57: {
				title: textAlignEnd('定价差价(元)(相比申请单价)'),
				width: 215,
				dataIndex: 'adjustDifferenceApplicationUnitPrice',
				align: 'right',
				render: (text: string, record: any) => {
					const num = todoTask?.editableFieldTags?.includes('fixedUnitPrice') ? Number(record.adjustPrice) : Number(record.fixedUnitPrice)
					const price = num > 0 ? num - Number(record.applicationUnitPrice) : 0
					const val = price !== 0 ? `${price > 0 ? '+' : ''}${lodashToFixed(price)}` : '--'
					return (
						<span style={{ color: val === '--' ? '#000000' : price > 0 ? '#45AF2E' : '#F03C3C' }}>
							{val}
						</span>
					)
				}
			},
		col_58: {
				title: '定价总额(元)',
				width: 135,
				dataIndex: 'totalFixedUnitPrice',
				total: true,
				align: 'right',
				render: (text: string, record: any) => {
					const price = todoTask?.editableFieldTags?.includes('fixedUnitPrice') ? Number(record.adjustPrice) : Number(record.fixedUnitPrice)
					const num = price * Number(record.applicationQuantity)
					return <div>{num ? `${lodashToFixed(num)}` : '--'}</div>
				}
			},
		col_59: {
				title: textAlignEnd('定价差额(元)(相比申请总额)'),
				width: 215,
				dataIndex: 'totalFixedUnitPriceAndPrice',
				total: true,
				align: 'right',
				render: (text: string, record: any) => {
					const num = todoTask?.editableFieldTags?.includes('fixedUnitPrice') ? record.adjustPrice : record.fixedUnitPrice
					const price = num ? (Number(num) - Number(record.applicationUnitPrice)) * Number(record.applicationQuantity) : 0
					const val = price !== 0 ? `${price > 0 ? '+' : ''}${lodashToFixed(price)}` : '--'
					return (
						<span style={{ color: price === 0 ? '#000000' : price > 0 ? '#45AF2E' : '#F03C3C' }}>
							{val}
						</span>
					)
				}
			},
		col_60: {
				title: textAlignEnd('定价点位(基于申请单价)'),
				width: 195,
				dataIndex: 'fixedApplicationUnitPrice',
				total: true,
				align: 'right',
				render: (text: string, record: any) => {
					const price = todoTask?.editableFieldTags?.includes('fixedUnitPrice') ? Number(record.adjustPrice) : Number(record.fixedUnitPrice)
					const num = price ? ((price - Number(record.applicationUnitPrice)) / Number(record.applicationUnitPrice)) * 100 : NaN
					const val = !isNaN(num)
						? `${lodashToFixed(num)}%(${lodashToFixed(record.applicationUnitPrice)})`
						: `--(${lodashToFixed(record.applicationUnitPrice)})`
					return val
				}
			},
		col_61: {
				title: textAlignEnd('定价点位(基于基准价)'),
				width: 185,
				dataIndex: 'fixedPoint',
				total: true,
				align: 'right',
				render: (text: string, record: any) => {
					const price = todoTask?.editableFieldTags?.includes('fixedUnitPrice') ? Number(record.adjustPrice) : Number(record.fixedUnitPrice)
					const num = price && Number(record.standardPrice) ? ((price - Number(record.standardPrice)) / Number(record.standardPrice)) * 100 : NaN
					return record.standardPrice
						? !isNaN(num)
							? `${lodashToFixed(num)}%(${lodashToFixed(record.standardPrice)})`
							: `--(${lodashToFixed(record.standardPrice)})`
						: '--'
				}
			},
		col_62: {
				title: textAlignEnd('定价点位(基于采购价)'),
				width: 185,
				dataIndex: 'fixedPointPurchasePrice',
				total: true,
				align: 'right',
				render: (text: string, record: any) => {
					const fixedPrice = todoTask?.editableFieldTags?.includes('fixedUnitPrice') ? Number(record.adjustPrice) : Number(record.fixedUnitPrice)
					const price = ['add', 'edit', 'import'].includes(state?.type) &&
						(['add', 'import'].includes(record.priceType ?? '') || detail?.status === 23)
						? record.purchasePrice
						: detail?.nature === 1
							? record.formalPurchasePrice
							: record.estimatePurchasePrice
					const num = fixedPrice && Number(price) ? ((fixedPrice - Number(price)) / Number(price)) * 100 : NaN
					const val = price
						? !isNaN(num)
							? `${lodashToFixed(num)}%(${lodashToFixed(price)})`
							: `--(${lodashToFixed(price)})`
						: '--'
					return val
				}
			},
		col_63: {
				title: textAlignEnd('定价点位(基于出厂价)'),
				width: 185,
				dataIndex: 'fixedPointFactoryPrice',
				total: true,
				align: 'right',
				render: (text: string, record: any) => {
					const fixedPrice = todoTask?.editableFieldTags?.includes('fixedUnitPrice') ? Number(record.adjustPrice) : Number(record.fixedUnitPrice)
					const price = ['add', 'edit', 'import'].includes(state?.type) &&
						(['add', 'import'].includes(record.priceType ?? '') || detail?.status === 23)
						? record.factoryPrice
						: detail?.nature === 1
							? record.formalFactoryPrice
							: record.estimateFactoryPrice
					const num = fixedPrice && Number(price) ? ((fixedPrice - Number(price)) / Number(price)) * 100 : NaN
					const val = price
						? !isNaN(num)
							? `${lodashToFixed(num)}%(${lodashToFixed(price)})`
							: `--(${lodashToFixed(price)})`
						: '--'
					return val
				}
			},
		col_64: {
			// 采购价
			title: (
				<span>
					<span
						className={
							todoTask?.editableFieldTags?.includes('purchasePrice') && todoTask?.taskId
								? modules.span
								: ''
						}
					></span>
					采购价(元)
				</span>
			),
			width: 145,
			dataIndex: 'purchasePrice',
			align: `${todoTask?.editableFieldTags?.includes('purchasePrice') && todoTask?.taskId ? 'center' : 'right'}`,
			editTable: (todoTask?.editableFieldTags?.includes('purchasePrice') && todoTask?.taskId),
			render: (text: string, record: any) => text ? `${lodashToFixed(text)}` : '--'
		},
		col_65: {
			// 采购差价(元)(相比初始采购价)
			title: textAlignEnd('采购差价(元)(相比初始采购价)'),
			width: 225,
			dataIndex: 'purchaseDifferenceApplicationStartPurchasePrice',
			align: 'right',
			render: (text: string, record: any) => {
				const price = Number(record.purchasePrice) - Number(record.initialPurchasePrice)
				const val = price !== 0 ? `${price > 0 ? '+' : ''}${lodashToFixed(price)}` : '--'
				return (
					<span style={{ color: val === '--' ? '#000000' : price > 0 ? '#45AF2E' : '#F03C3C' }}>
						{val}
					</span>
				)
			}
		},
		col_66: {
			// 采购差额
			title: textAlignEnd('采购差额(元)(相比初始采购总额)'),
			width: 235,
			dataIndex: 'purchaseDifferenceApplicationStartPurchasePriceTotal',
			align: 'right',
			render: (text: string, record: any) => {
				const price = (Number(record.purchasePrice) - Number(record.initialPurchasePrice)) * Number(record.applicationQuantity)
				const val = price !== 0 ? `${price > 0 ? '+' : ''}${lodashToFixed(price)}` : '--'
				return (
					<span style={{ color: val === '--' ? '#000000' : price > 0 ? '#45AF2E' : '#F03C3C' }}>
						{val}
					</span>
				)
			}
		},
		col_67: {
			// 采购点位
			title: textAlignEnd('采购点位(基于初始采购价)'),
			width: 215,
			dataIndex: 'purchaseApplicationStartPurchasePrice',
			total: true,
			align: 'right',
			render: (text: string, record: any) => {
				const num = record.purchasePrice && record.initialPurchasePrice
					? ((Number(record.purchasePrice) - Number(record.initialPurchasePrice)) / Number(record.initialPurchasePrice)) * 100
					: NaN
				return record.initialPurchasePrice
					? !isNaN(num)
						? `${lodashToFixed(num)}%(${lodashToFixed(record.initialPurchasePrice)})`
						: `--(${lodashToFixed(record.initialPurchasePrice)})`
					: '--'
			}
		},
		col_68: {
				title: '评审单号',
				width: 140,
				dataIndex: 'reviewNum',
				render: (text: string, record: Item) => <div>{text && record.consultCode ? text : '--'}</div>
			},
		col_69: {
				title: '机组型号',
				width: 140,
				dataIndex: 'unitModel',
				render: (text: string, record: Item) => <div>{text && record.consultCode ? text : '--'}</div>
			},
		col_70: {
				title: '设备编号',
				width: 140,
				dataIndex: 'deviceNum',
				render: (text: string, record: Item) => <div>{text && record.consultCode ? text : '--'}</div>
			},
		col_71: {
				title: '关联预报单',
				width: 250,
				dataIndex: 'forecastCode',
				editTable: ['add', 'edit', 'import'].includes(state?.type),
				render: (text: string, record: any) => {
					const val = record.forecastQuotationPriceListId ? `${dict?.finance_forecast_quotation_scene_type?.[record.forecastQuotationSceneType ?? 0]}(${record.forecastQuotationPriceCode})` : '--'
					return val
				}
			},
		col_72: {
				title: '预报单价(元)',
				align: 'right',
				width: 120,
				dataIndex: 'forecastApprovedUnitPrice',
				render: (text: string, record: any) => {
					const val = record.forecastQuotationPriceListId && record.forecastQuotationApprovedUnitPrice ? `${lodashToFixed(record.forecastQuotationApprovedUnitPrice)}` : '--'
					return val
				}
			},
		col_73: {
			// 采购总额
			title: textAlignEnd('采购总额(元)'),
			width: 145,
			dataIndex: 'totalPurchasePrice',
			align: 'right',
			total: true,
			render: (text: string, record: any) => {
				const num = Number(record.purchasePrice) * Number(record.applicationQuantity)
				return <div>{num ? `${lodashToFixed(num)}` : '--'}</div>
			}
		},
		col_75: {
			// 关联咨询单
			title: '关联咨询单',
			width: 170,
			dataIndex: 'relConsultItemCode',
			render: (text: string, record: any) => Number(record?.commodityClassification ?? 0) === 5 && text ? text : '--'
		},	

	}
}

export function getTabColumns(params: TabColumnsProps & { getWidth: true }): number
export function getTabColumns(params: TabColumnsProps & { getWidth?: false | undefined }): {}[]
export function getTabColumns({
	state,
	changeValues,
	changeStatus,
	toNavigate,
	inputOnBlur,
	dict,
	detail,
	todoTask,
	rowSelect,
	getWidth,
}: TabColumnsProps): number | {}[] {
	const col = getCol({
		state,
		changeValues,
		changeStatus,
		toNavigate,
		inputOnBlur,
		dict,
		detail,
		todoTask,
		rowSelect,
		getWidth
	})
	const colStatus = {
		type: detail?.sceneType ?? 0, // 价格类型 - 1备货价 2项目价 3指定价 4合同生成价 5二类商品 6激励价
		showExecutorUnitPrice: rowSelect?.some(
			(i: { executorUnitPrice: number }) => i.executorUnitPrice && i.executorUnitPrice > 0
		) ?? false,
		nature_1: detail?.nature === 1, // 正式单
		nature_2: detail?.nature === 2, // 预估单
		status_1: [70, 33, 68, 39].includes(detail?.status ?? 0), // 生效中、已失效、已禁用、已作废
	}
	const showOperateCol =
		['look', 'lookEstimatedPrice', 'officialPrice'].includes(state?.type ?? '') &&
		colStatus.status_1 &&
		((state?.tabKey === 'prices' &&
			detail?.nature === 1 &&
			getBtnJurisdiction('/finance/price-apply/prices/change-status')) ||
			(state?.tabKey === 'advanceshipment' &&
				detail?.nature === 2 &&
				getBtnJurisdiction('/finance/price-apply/advanceshipment/change-status')) ||
			(state?.tabKey === 'contract' &&
				getBtnJurisdiction('/finance/price-apply/contract/change-status')))
	let tabCol: {}[] = []

	if (state?.type === 'approve') {
		// 审批-正式单
		if (colStatus.nature_1) {
			tabCol = [
				// 序号
				col.col_1,
				// 申报类型
				...(todoTask?.visibleFieldTags?.includes('declarationType') ? [col.col_42] : []),
				// 资源品类
				...(todoTask?.visibleFieldTags?.includes('resourceCategory') ? [col.col_43] : []),
				// 关联订单 || 关联报价单
				...([2, 3].includes(colStatus.type) ? [col.col_3] : colStatus.type == 4 ? [col.col_4] : []),
				// 商品型号-商品编码-规格-生产用编码-单位-是否标品
				...[col.col_5, col.col_6, col.col_7, col.col_8, col.col_9, col.col_10],
				// 是否定制
				...([2, 3].includes(colStatus.type) ? [col.col_11] : []),
				// 询价单号
				...([5].includes(colStatus.type) ? [col.col_44] : []),
				// 评审单号-机组型号-设备编号
				...([5].includes(colStatus.type) ? [col.col_68, col.col_69, col.col_70] : []),
				// 使用政策-政策单价
				...([2, 3].includes(colStatus.type) ? [col.col_12, col.col_13] : []),
				// 关联预报单-预报单价
				...([2, 3].includes(colStatus.type) ? [col.col_71, col.col_72] : []),
				// 批复单价
				...(detail?.approvalPass === true && visibleFieldTags(todoTask, 'approvedUnitPrice') ? [col.col_33] : []),
				// 批复数量
				...(detail?.approvalPass === true ? [col.col_32] : []),
				// 批复总额
				...(detail?.approvalPass === true && visibleFieldTags(todoTask, 'approvedUnitPrice') ? [col.col_34] : []),
				// 申请单价
				...(visibleFieldTags(todoTask, 'applicationUnitPrice') ? [col.col_15] : []),
				// 申请数量
				col.col_16,
				// 申请总额
				...(visibleFieldTags(todoTask, 'applicationUnitPrice') ? [col.col_17] : []),
				// 浮动点位-基准价
				...([1, 2, 3, 6].includes(colStatus.type) &&
					visibleFieldTags(todoTask, 'applicationUnitPrice') &&
					visibleFieldTags(todoTask, 'standardPrice')
					? [col.col_21]
					: []),
				// 浮动点位-采购价
				...([5].includes(colStatus.type) &&
					visibleFieldTags(todoTask, 'applicationUnitPrice') &&
					todoTask?.visibleFieldTags?.includes('purchasePrice')
					? [col.col_45]
					: []),
				// 浮动点位-出厂价
				...([5].includes(colStatus.type) &&
					visibleFieldTags(todoTask, 'applicationUnitPrice') &&
					visibleFieldTags(todoTask, 'factoryPrice')
					? [col.col_46]
					: []),
				// 调整单价
				...(todoTask?.visibleFieldTags?.includes('adjustPrice') ? [col.col_30] : []),
				// 调整差价(元)(相比申请单价)
				...(todoTask?.visibleFieldTags?.includes('adjustPrice') &&
					visibleFieldTags(todoTask, 'applicationUnitPrice')
					? [col.col_51]
					: []),
				// 调整总额
				...(todoTask?.visibleFieldTags?.includes('adjustPrice') ? [col.col_31] : []),
				// 调整差额(元)(相比申请总额)
				...(todoTask?.visibleFieldTags?.includes('adjustPrice') &&
					visibleFieldTags(todoTask, 'applicationUnitPrice')
					? [col.col_55]
					: []),
				// 调整点位-基于申请单价
				...(todoTask?.visibleFieldTags?.includes('adjustPrice') &&
					visibleFieldTags(todoTask, 'applicationUnitPrice')
					? [col.col_52]
					: []),
				// 调整点位-基准价
				...([1, 2, 3, 6].includes(colStatus.type) &&
					todoTask?.visibleFieldTags?.includes('adjustPrice') &&
					visibleFieldTags(todoTask, 'standardPrice')
					? [col.col_32]
					: []),
				// 调整点位-采购价
				...([5].includes(colStatus.type) &&
					todoTask?.visibleFieldTags?.includes('purchasePrice') &&
					todoTask?.visibleFieldTags?.includes('adjustPrice')
					? [col.col_49]
					: []),
				// 调整点位-出厂价
				...([5].includes(colStatus.type) &&
					todoTask?.visibleFieldTags?.includes('adjustPrice') &&
					visibleFieldTags(todoTask, 'factoryPrice')
					? [col.col_50]
					: []),
				// 定价单价
				...(todoTask?.visibleFieldTags?.includes('fixedUnitPrice') ? [col.col_56] : []),
				// 定价差价(元)(相比申请单价)
				...(todoTask?.visibleFieldTags?.includes('fixedUnitPrice') &&
					visibleFieldTags(todoTask, 'applicationUnitPrice')
					? [col.col_57]
					: []),
				// 定价总额(元)
				...(todoTask?.visibleFieldTags?.includes('fixedUnitPrice') ? [col.col_58] : []),
				// 定价差额(元)(相比申请总额)
				...(todoTask?.visibleFieldTags?.includes('fixedUnitPrice') &&
					visibleFieldTags(todoTask, 'applicationUnitPrice')
					? [col.col_59]
					: []),
				// 定价点位(基于申请单价)
				...(todoTask?.visibleFieldTags?.includes('fixedUnitPrice') &&
					visibleFieldTags(todoTask, 'applicationUnitPrice')
					? [col.col_60]
					: []),
				// 定价点位(基于基准价)
				...([1, 2, 3, 6].includes(colStatus.type) &&
					todoTask?.visibleFieldTags?.includes('fixedUnitPrice') &&
					visibleFieldTags(todoTask, 'standardPrice')
					? [col.col_61]
					: []),
				// 定价点位(基于采购价)
				...([5].includes(colStatus.type) &&
					todoTask?.visibleFieldTags?.includes('fixedUnitPrice') &&
					todoTask?.visibleFieldTags?.includes('purchasePrice')
					? [col.col_62]
					: []),
				// 定价点位(基于出厂价)
				...([5].includes(colStatus.type) &&
					todoTask?.visibleFieldTags?.includes('fixedUnitPrice') &&
					visibleFieldTags(todoTask, 'factoryPrice')
					? [col.col_63]
					: []),
				// 采购价-采购总额
				...([5].includes(colStatus.type) && todoTask?.visibleFieldTags?.includes('purchasePrice')
					? [col.col_64, col.col_73]
					: []),
				// 采购差价(元)(相比初始采购价)
				...([5].includes(colStatus.type) &&
					todoTask?.visibleFieldTags?.includes('purchasePrice') &&
					todoTask?.visibleFieldTags?.includes('initialPurchasePrice')
					? [col.col_65]
					: []),
				// 采购差额(元)(相比初始采购总额)
				...([5].includes(colStatus.type) &&
					todoTask?.visibleFieldTags?.includes('purchasePrice') &&
					todoTask?.visibleFieldTags?.includes('initialPurchasePrice')
					? [col.col_66]
					: []),
				// 采购点位(基于初始采购价)
				...([5].includes(colStatus.type) &&
					todoTask?.visibleFieldTags?.includes('purchasePrice') &&
					todoTask?.visibleFieldTags?.includes('initialPurchasePrice')
					? [col.col_67]
					: []),
				// 执行方单价-执行方总额
				...(colStatus.showExecutorUnitPrice && visibleFieldTags(todoTask, 'executorUnitPrice')
					? [col.col_28, col.col_29]
					: []),
				// 合同单价-合同总额
				...([2, 5].includes(colStatus.type) && visibleFieldTags(todoTask, 'contractUnitPrice')
					? [col.col_38, col.col_39]
					: []),
				// 相近机型型号
				...(todoTask?.visibleFieldTags?.includes('similarModel') ? [col.col_40] : []),
				// 相近机型编码
				...(todoTask?.visibleFieldTags?.includes('similarCode') ? [col.col_41] : []),
			]
		}
		// 审批-预估单
		if (colStatus.nature_2) {
			tabCol = [
				// 序号
				col.col_1,
				// 关联订单 || 关联报价单
				...([2, 3].includes(colStatus.type) ? [col.col_3] : colStatus.type == 4 ? [col.col_4] : []),
				// 商品型号-商品编码-规格-生产用编码-单位-是否标品
				...[col.col_5, col.col_6, col.col_7, col.col_8, col.col_9, col.col_10],
				// 是否定制
				...([2, 3].includes(colStatus.type) ? [col.col_11] : []),
				// 询价单号
				...([5].includes(colStatus.type) ? [col.col_44] : []),
				// 评审单号-机组型号-设备编号
				...([5].includes(colStatus.type) ? [col.col_68, col.col_69, col.col_70] : []),
				// 使用政策-政策单价
				...([2, 3].includes(colStatus.type) ? [col.col_12, col.col_13] : []),
				// 申请单价
				...(visibleFieldTags(todoTask, 'applicationUnitPrice') ? [col.col_15] : []),
				// 申请数量
				col.col_16,
				// 申请总额
				...(visibleFieldTags(todoTask, 'applicationUnitPrice') ? [col.col_17] : []),
				// 浮动点位-基准价
				...([1, 2, 3, 6].includes(colStatus.type) &&
					visibleFieldTags(todoTask, 'applicationUnitPrice') &&
					visibleFieldTags(todoTask, 'standardPrice')
					? [col.col_21]
					: []),
				// 浮动点位-采购价
				...([5].includes(colStatus.type) &&
					visibleFieldTags(todoTask, 'applicationUnitPrice') &&
					todoTask?.visibleFieldTags?.includes('purchasePrice')
					? [col.col_45]
					: []),
				// 浮动点位-出厂价
				...([5].includes(colStatus.type) &&
					visibleFieldTags(todoTask, 'applicationUnitPrice') &&
					visibleFieldTags(todoTask, 'factoryPrice')
					? [col.col_46]
					: []),
				// 预估单价
				...(todoTask?.visibleFieldTags?.includes('estimatedUnitPrice') || detail?.approvalPass
					? [col.col_33]
					: []),
				// 预估差额(元)(相比申请单价)
				...(todoTask?.visibleFieldTags?.includes('estimatedUnitPrice') || detail?.approvalPass
					? [col.col_53]
					: []),
				// 预估总额
				...(todoTask?.visibleFieldTags?.includes('estimatedUnitPrice') || detail?.approvalPass
					? [col.col_34]
					: []),
				// 预估点位-基于申请单价
				...(todoTask?.visibleFieldTags?.includes('estimatedUnitPrice') ? [col.col_54] : []),
				// 预估点位-基准价
				...([1, 2, 3, 6].includes(colStatus.type) &&
					todoTask?.visibleFieldTags?.includes('estimatedUnitPrice')
					? [col.col_35]
					: []),
				// 预估点位-采购价
				...([5].includes(colStatus.type) &&
					todoTask?.visibleFieldTags?.includes('estimatedUnitPrice') &&
					todoTask?.visibleFieldTags?.includes('purchasePrice')
					? [col.col_47]
					: []),
				// 预估点位-出厂价
				...([5].includes(colStatus.type) && todoTask?.visibleFieldTags?.includes('estimatedUnitPrice')
					? [col.col_48]
					: []),
				// 执行方单价-执行方总额
				...(colStatus.showExecutorUnitPrice && visibleFieldTags(todoTask, 'executorUnitPrice')
					? [col.col_28, col.col_29]
					: []),
				// 合同单价-合同总额
				...(colStatus.type === 2 && visibleFieldTags(todoTask, 'contractUnitPrice')
					? [col.col_38, col.col_39]
					: []),
				// 相近机型型号
				col.col_40,
				// 相近机型编码
				col.col_41,
			]
		}
	} else if (['estimatedPrice', 'editEstimatedPrice'].includes(state?.type ?? '')) {
		// 授予预估价/编辑预估价-正式单
		if (colStatus.nature_1) {
			tabCol = [
				// 序号
				col.col_1,
				// 关联订单 || 关联报价单
				...([2, 3].includes(colStatus.type) ? [col.col_3] : colStatus.type == 4 ? [col.col_4] : []),
				// 商品型号-商品编码-规格-生产用编码-单位-是否标品
				...[col.col_5, col.col_6, col.col_7, col.col_8, col.col_9, col.col_10],
				// 是否定制
				...([2, 3].includes(colStatus.type) ? [col.col_11] : []),
				// 询价单号
				...([5].includes(colStatus.type) ? [col.col_44] : []),
				// 使用政策-政策单价
				...([2, 3].includes(colStatus.type) ? [col.col_12, col.col_13] : []),
				// 关联预报单-预报单价
				...([2, 3].includes(colStatus.type) ? [col.col_71, col.col_72] : []),
				// 申请单价
				...(visibleFieldTags(todoTask, 'applicationUnitPrice') ? [col.col_15] : []),
				// 申请数量
				col.col_16,
				// 申请总额
				...(visibleFieldTags(todoTask, 'applicationUnitPrice') ? [col.col_17] : []),
				// 浮动点位-基准价
				...([1, 2, 3, 6].includes(colStatus.type) &&
					visibleFieldTags(todoTask, 'applicationUnitPrice') &&
					visibleFieldTags(todoTask, 'standardPrice')
					? [col.col_21]
					: []),
				// 浮动点位-采购价
				...([5].includes(colStatus.type) ? [col.col_45] : []),
				// 浮动点位-出厂价
				...([5].includes(colStatus.type) &&
					visibleFieldTags(todoTask, 'applicationUnitPrice') &&
					visibleFieldTags(todoTask, 'factoryPrice')
					? [col.col_46]
					: []),
				// 预估单价
				col.col_33,
				// 预估差额(元)(相比申请单价)
				col.col_53,
				// 预估总额
				col.col_34,
				// 预估点位-基于申请单价
				col.col_54,
				// 预估点位-基准价
				...([1, 2, 3, 6].includes(colStatus.type) ? [col.col_35] : []),
				// 预估点位-采购价
				...([5].includes(colStatus.type) ? [col.col_47] : []),
				// 预估点位-出厂价
				...([5].includes(colStatus.type) ? [col.col_48] : []),
				// 执行方单价-执行方总额
				...(colStatus.showExecutorUnitPrice && visibleFieldTags(todoTask, 'executorUnitPrice')
					? [col.col_28, col.col_29]
					: []),
				// 合同单价-合同总额
				...([2, 5].includes(colStatus.type) && visibleFieldTags(todoTask, 'contractUnitPrice')
					? [col.col_38, col.col_39]
					: []),
				// 相近机型型号
				col.col_40,
				// 相近机型编码
				col.col_41,
			]
		}
		// 授予预估价/编辑预估价-预估单
		if (colStatus.nature_2) {
			tabCol = [
				// 序号
				col.col_1,
				// 关联订单 || 关联报价单
				...([2, 3].includes(colStatus.type) ? [col.col_3] : colStatus.type == 4 ? [col.col_4] : []),
				// 商品型号-商品编码-规格-生产用编码-单位-是否标品
				...[col.col_5, col.col_6, col.col_7, col.col_8, col.col_9, col.col_10],
				// 是否定制
				...([2, 3].includes(colStatus.type) ? [col.col_11] : []),
				// 询价单号
				...([5].includes(colStatus.type) ? [col.col_44] : []),
				// 使用政策-政策单价
				...([2, 3].includes(colStatus.type) ? [col.col_12, col.col_13] : []),
				// 申请单价
				...(visibleFieldTags(todoTask, 'applicationUnitPrice') ? [col.col_15] : []),
				// 申请数量
				col.col_16,
				// 申请总额
				...(visibleFieldTags(todoTask, 'applicationUnitPrice') ? [col.col_17] : []),
				// 浮动点位-基准价
				...([1, 2, 3, 6].includes(colStatus.type) &&
					visibleFieldTags(todoTask, 'applicationUnitPrice') &&
					visibleFieldTags(todoTask, 'standardPrice')
					? [col.col_21]
					: []),
				// 浮动点位-采购价
				...([5].includes(colStatus.type) ? [col.col_45] : []),
				// 浮动点位-出厂价
				...([5].includes(colStatus.type) &&
					visibleFieldTags(todoTask, 'applicationUnitPrice') &&
					visibleFieldTags(todoTask, 'factoryPrice')
					? [col.col_46]
					: []),
				// 预估单价
				col.col_33,
				// 预估差额(元)(相比申请单价)
				col.col_53,
				// 预估总额
				col.col_34,
				// 预估点位-基于申请单价
				col.col_54,
				// 预估点位-基准价
				...([1, 2, 3, 6].includes(colStatus.type) ? [col.col_35] : []),
				// 预估点位-采购价
				...([5].includes(colStatus.type) ? [col.col_47] : []),
				// 预估点位-出厂价
				...([5].includes(colStatus.type) ? [col.col_48] : []),
				// 执行方单价-执行方总额
				...(colStatus.showExecutorUnitPrice && visibleFieldTags(todoTask, 'executorUnitPrice')
					? [col.col_28, col.col_29]
					: []),
				// 合同单价-合同总额
				...(colStatus.type === 2 && visibleFieldTags(todoTask, 'contractUnitPrice')
					? [col.col_38, col.col_39]
					: []),
				// 相近机型型号
				col.col_40,
				// 相近机型编码
				col.col_41,
			]
		}
	} else if (state?.type === 'ASapprove') {
		// 提前发货申请
		tabCol = [
			// 序号
			col.col_1,
			// 关联订单 || 关联报价单
			...([2, 3].includes(colStatus.type) ? [col.col_3] : colStatus.type == 4 ? [col.col_4] : []),
			// 商品型号-商品编码-规格-生产用编码-单位-是否标品
			...[col.col_5, col.col_6, col.col_7, col.col_8, col.col_9, col.col_10],
			// 是否定制
			...([2, 3].includes(colStatus.type) ? [col.col_11] : []),
			// 询价单号
			...([5].includes(colStatus.type) ? [col.col_44] : []),
			// 使用政策-政策单价
			...([2, 3].includes(colStatus.type) ? [col.col_12, col.col_13] : []),
			// 关联预报单-预报单价
			...([2, 3].includes(colStatus.type) ? [col.col_71, col.col_72] : []),
			// 申请单价
			col.col_15,
			// 申请数量
			col.col_16,
			// 申请总额
			col.col_17,
			// 浮动点位-基准价
			...([1, 2, 3, 6].includes(colStatus.type) ? [col.col_21] : []),
			// 浮动点位-采购价
			...([5].includes(colStatus.type) && todoTask?.visibleFieldTags?.includes('purchasePrice')
				? [col.col_45]
				: []),
			// 浮动点位-出厂价
			...([5].includes(colStatus.type) ? [col.col_46] : []),
			// 预估单价
			...(todoTask?.visibleFieldTags?.includes('estimatedUnitPrice') ? [col.col_33] : []),
			// 预估差额(元)(相比申请单价)
			...(todoTask?.visibleFieldTags?.includes('estimatedUnitPrice') ? [col.col_53] : []),
			// 预估总额
			...(todoTask?.visibleFieldTags?.includes('estimatedUnitPrice') ? [col.col_34] : []),
			// 预估点位-基于申请单价
			...(todoTask?.visibleFieldTags?.includes('estimatedUnitPrice') ? [col.col_54] : []),
			// 预估点位-基准价
			...([1, 2, 3, 6].includes(colStatus.type) &&
				todoTask?.visibleFieldTags?.includes('estimatedUnitPrice')
				? [col.col_35]
				: []),
			// 预估点位-采购价
			...([5].includes(colStatus.type) &&
				todoTask?.visibleFieldTags?.includes('estimatedUnitPrice') &&
				todoTask?.visibleFieldTags?.includes('purchasePrice')
				? [col.col_47]
				: []),
			// 预估点位-出厂价
			...([5].includes(colStatus.type) && todoTask?.visibleFieldTags?.includes('estimatedUnitPrice')
				? [col.col_48]
				: []),
			// 执行方单价-执行方总额
			...([2, 5].includes(colStatus.type) && colStatus.showExecutorUnitPrice ? [col.col_28, col.col_29] : []),
			// 合同单价-合同总额
			...([2, 5].includes(colStatus.type) ? [col.col_38, col.col_39] : []),
			// 相近机型型号
			col.col_40,
			// 相近机型编码
			col.col_41,
		]
	} else {
		// 查看
		if ([1, 2, 3, 5, 6].includes(colStatus.type)) {
			tabCol = [
				// 序号
				col.col_1,
				// 操作
				...(showOperateCol ? [col.col_2] : []),
				// 关联订单
				...([2, 3].includes(colStatus.type) ? [col.col_3] : []),
				// 商品型号-商品编码-规格-生产用编码-单位-是否标品
				...[col.col_5, col.col_6, col.col_7, col.col_8, col.col_9, col.col_10],
				// 是否定制
				...([2, 3].includes(colStatus.type) ? [col.col_11] : []),
				// 询价单号
				...([5].includes(colStatus.type) ? [col.col_44] : []),
				// 使用政策-政策单价
				...([2, 3].includes(colStatus.type) ? [col.col_12, col.col_13] : []),
				// 关联预报单-预报单价
				...([2, 3].includes(colStatus.type) ? [col.col_71, col.col_72] : []),
				// 批复数量-批复单价-批复总额
				...(colStatus.status_1 && colStatus.nature_1 ? [col.col_18, col.col_19, col.col_20] : []),
				// 已用数量-可用数量
				...(colStatus.status_1 ? [col.col_22, col.col_23] : []),
				// 预估单价-预估总额
				...(colStatus.nature_2 ? [col.col_33, col.col_34] : []),
				// 申请单价
				col.col_15,
				// 申请数量
				col.col_16,
				// 申请总额
				col.col_17,
				// 浮动点位-基准价
				...([21, 22, 23].includes(detail?.status ?? 0) && [1, 2, 3, 6].includes(colStatus.type)
					? [col.col_21]
					: []),
				// 浮动点位-出厂价
				...([5].includes(colStatus.type) && [21, 22, 23].includes(detail?.status ?? 0)
					? [col.col_46]
					: []),
				// 执行方单价-执行方总额
				...([2, 5].includes(colStatus.type) && colStatus.showExecutorUnitPrice
					? [col.col_28, col.col_29]
					: []),
				// 合同单价-合同总额
				...([2, 5].includes(colStatus.type) ? [col.col_38, col.col_39] : []),
				// 相近机型型号
				col.col_40,
				// 相近机型编码
				col.col_41,
			]
		} else {
			tabCol = [
				// 序号
				col.col_1,
				// 操作
				...(showOperateCol ? [col.col_2] : []),
				// 关联报价单
				col.col_4,
				// 关联咨询单
				col.col_75,
				// 商品型号-商品编码-规格-生产用编码-单位-是否标品
				...[col.col_5, col.col_6, col.col_7, col.col_8, col.col_9, col.col_10],
				// 批复数量-批复单价-批复总额
				...(colStatus.status_1 && colStatus.nature_1 ? [col.col_18, col.col_19, col.col_20] : []),
				// 批复提货方单价-批复提货方总额
				...(detail?.consignorChannelOutletsId !== detail?.receiverCompanyId &&
					colStatus.status_1 &&
					colStatus.nature_1
					? [col.col_24, col.col_25]
					: []),
				// 预估单价-预估总额
				...(colStatus.nature_2 ? [col.col_33, col.col_34] : []),
				// 预估提货方单价-预估提货方总额
				...(detail?.consignorChannelOutletsId !== detail?.receiverCompanyId && colStatus.nature_2
					? [col.col_36, col.col_37]
					: []),
				// 已用数量-可用数量
				...(colStatus.status_1 ? [col.col_22, col.col_23] : []),
				// 申请单价
				col.col_15,
				// 申请数量
				col.col_16,
				// 申请总额
				col.col_17,
				// 浮动点位-基准价
				...([21, 22, 23].includes(detail?.status ?? 0) ? [col.col_21] : []),
				// 提货方单价-提货方总额
				...(detail?.consignorChannelOutletsId !== detail?.receiverCompanyId
					? [col.col_26, col.col_27]
					: []),
				// 执行方单价-执行方总额
				...(detail?.consignorChannelOutletsId !== detail?.executiveSubject &&
					detail?.executiveSubjectSource != 3
					? [col.col_28, col.col_29]
					: []),
				// 相近机型型号
				col.col_40,
				// 相近机型编码
				col.col_41,
			]
		}
	}

	if (getWidth) {
		let widths = 0
		tabCol.map((i: any) => {
			widths += Number(i.width)
		})
		return widths
	}
	return tabCol
}

const getNumToString = (show: boolean, price: number, twoPrice: number) => {
	const val = show ? `${lodashToFixed((price / twoPrice - 1) * 100)}%` : '--'
	return val
}

export const getTabSummary = (
	rowSelect: Item[],
	querySelect: { showQuery: boolean; rowList: Item[]; reset?: boolean },
	detail: { nature: number },
	showExecutorUnitPrice: boolean,
	state: { type: string },
	todoTask?: todoTaskType
) => {
	const total: { [key: string]: any } = {
		to_applicationQuantity: 0, // 申请数量
		to_totalPrice: 0, // 申请总额
		to_price: 0, // 浮动点位
		to_totalPrice_stand: 0, // 申请总额-有基准价
		to_applicationQuantity_stand: 0, // 基准价*申请数量
		to_approvedQuantity: 0, // 批复数量
		to_totalApproved: 0, // 批复总额
		to_totalApprovedConsignorUnitPrice: 0, // 批复提货方总额
		to_totalConsignorUnitPrice: 0, // 提货方总额
		to_totalExecutorUnitPrice: 0, // 执行方总额
		to_usedQty: 0, // 已用数量
		to_usedQtys: 0, // 可用数量
		// 审批 - 调整单价
		to_totalAdjustPrice: 0, // 调整总额
		to_adjustStand: 0, // 有调整单价和基准价 申请数量 * 基准价
		to_totalAdjustPriceStand: 0, // 有调整单价和基准价 申请数量 * 调整单价
		to_adjustPoint: 0, // 调整点位
		// 预估单 - 预估单价
		to_totalEstimatedPrice: 0, // 预估总额
		to_estimatedPriceStand: 0, // 有预估单价和(预估)基准价 申请数量 * 基准价
		to_totalEstimatedPriceStand: 0, // 有预估单价和(预估)基准价 申请数量 * 预估单价
		to_adjustEstimatedPrice: 0, // 预估点位

		to_totalEstimatedConsignorUnitPrice: 0, // 预估提货方总额
		// 合同
		to_totalContractPrice: 0, // 合同总额
		// 毛利率
		to_grossMarginPrice: 0, // 申请毛利率
		to_grossMarginExecutorUnitPrice: 0, // 执行方毛利率
		to_grossMarginAdjustPrice: 0, // 调整后毛利率
		to_grossMarginApproved: 0, // 批复毛利率
		// 二类商品
		to_factoryPrice: 0, // 浮动点位-出厂价
		to_totalFactoryPrice: 0, // 出厂价总额
		to_purchasePrice: 0, // 浮动点位-采购价
		to_totalPurchasePrice: 0, // 采购价总额
		to_adjustEstimatedPurchasePrice: 0, // 预估点位-采购价
		to_adjustEstimatedFactoryPrice: 0, // 预估点位-出厂价
		to_adjustPointPurchasePrice: 0, //调整点位-采购价
		to_adjustPointFactoryPrice: 0, //调整点位-出厂价
		to_totalPurchasePriceAndPurchasePrice: 0,
		to_totalFactoryPriceAndFactory: 0,
		// 差额 / 点位 - 基于申请单价
		to_totalQuantityAndPrice: 0, // 有调整单价 申请数量 * 申请单价
		to_adjustApplicationUnitPrice: 0, // 调整点位(基于申请单价)
		to_totalEstimatedAndPrice: 0, // 有预估单价 申请数量 * 申请单价
		to_estimatedApplicationUnitPrice: 0, // 预估点位(基于申请单价)
		// 提前发货申请
		to_ASapprove_totalPurchasePrice: 0, // 预估点位(采购价)-取预估单对应值
		to_ASapprove_totalFactoryPrice: 0, // 预估点位(出厂价)-取预估单对应值
		// 定价单价
		to_totalFixedUnitPrice: 0, //  定价总额
		to_totalFixedUnitPriceAndPrice: 0, // 定价差额(元)(相比申请总额)
		to_totalFixedAndPrice: 0, // 有定价单价 申请数量 * 申请单价
		to_fixedApplicationUnitPrice: 0, // 定价点位(基于申请单价)
		to_totalfixedPriceStand: 0, // 有定价单价和基准价 申请数量 * 定价单价
		to_fixedStand: 0, // 有定价单价和基准价 申请数量 * 基准价
		to_fixedPoint: 0, // 定价点位(基于基准价)
		to_fixedPointPurchasePrice: 0, // 定价点位-采购价
		to_fixedPointFactoryPrice: 0, //定价点位-出厂价
		to_totalStartPurchasePrice: 0, // 初始采购价总额 
		to_purchaseApplicationStartPurchasePrice: 0, // 采购点位(基于初始采购价)
	}
	const getSummary = (list: Item[]) => {
		list?.forEach((item: Item) => {
			const num = {
				applicationQuantity: Number(item?.applicationQuantity ?? ''), // 申请数量
				applicationUnitPrice: Number(item?.applicationUnitPrice ?? ''), // 申请单价
				approvedQuantity: Number(item?.approvedQuantity ?? ''), // 批复数量
				totalApproved: Number(item?.totalApproved ?? ''), // 批复总额
				standardPrice: Number(item?.standardPrice ?? ''), // 基准价
				approvedConsignorUnitPrice: Number(item?.approvedConsignorUnitPrice ?? ''), // 批复提货方单价
				consignorUnitPrice: Number(item?.consignorUnitPrice ?? ''), // 提货方单价
				executorUnitPrice: Number(item?.executorUnitPrice ?? ''), // 执行方单价
				usedQty: Number(item?.usedQty ?? ''), // 已用数量
				adjustPrice: Number(item?.adjustPrice ?? ''), // 调整单价
				estimatedPrice: Number(item?.estimatedPrice ?? ''), // 预估单价
				estimatedStandardPrice: Number(item?.estimatedStandardPrice ?? ''), // 基准价(预估)
				estimatedConsignorUnitPrice: Number(item?.estimatedConsignorUnitPrice ?? ''), //  提货方单价(预估)
				contractUnitPrice: Number(item?.contractUnitPrice ?? ''), //  合同单价
				formalPurchasePrice: Number(item?.formalPurchasePrice ?? ''), // 采购价
				estimatePurchasePrice: Number(item?.estimatePurchasePrice ?? ''), // 采购价(预估)
				formalFactoryPrice: Number(item?.formalFactoryPrice ?? ''), // 出厂价
				estimateFactoryPrice: Number(item?.estimateFactoryPrice ?? ''), // 出厂价(预估)
				to_totalAdjustPriceAndPrice: 0, // 调整差额(元)(相比申请总额)
				fixedUnitPrice: Number(item?.fixedUnitPrice), // 定价单价
				initialPurchasePrice: Number(item?.initialPurchasePrice ?? ''), // 初始采购价
			}
			total.to_applicationQuantity += num.applicationQuantity
			total.to_totalPrice += num.applicationQuantity * num.applicationUnitPrice
			total.to_approvedQuantity += num.approvedQuantity
			total.to_totalApproved += num.totalApproved
			total.to_totalPrice_stand += num.standardPrice > 0 ? num.applicationUnitPrice * num.applicationQuantity : 0
			total.to_applicationQuantity_stand += num.standardPrice > 0 ? num.applicationQuantity * num.standardPrice : 0
			total.to_totalApprovedConsignorUnitPrice += num.approvedConsignorUnitPrice * num.approvedQuantity
			total.to_totalConsignorUnitPrice += num.consignorUnitPrice * num.applicationQuantity
			total.to_totalExecutorUnitPrice += num.executorUnitPrice * num.applicationQuantity
			total.to_usedQty += num.usedQty
			total.to_usedQtys +=
				num.approvedQuantity > 0 && detail?.nature === 1
					? num.approvedQuantity - num.usedQty
					: num.applicationQuantity > 0 && detail?.nature === 2
						? num.applicationQuantity - num.usedQty
						: 0
			total.to_totalAdjustPrice += num.applicationQuantity * num.adjustPrice
			total.to_adjustStand += num.standardPrice > 0 ? num.applicationQuantity * num.standardPrice : 0
			total.to_totalAdjustPriceStand += num.standardPrice > 0 ? num.applicationQuantity * num.adjustPrice : 0
			total.to_totalEstimatedPrice += num.estimatedPrice * num.applicationQuantity
			total.to_estimatedPriceStand += num.estimatedStandardPrice > 0 ? num.applicationQuantity * num.estimatedStandardPrice : 0
			total.to_totalEstimatedPriceStand += num.estimatedStandardPrice > 0 ? num.applicationQuantity * num.estimatedPrice : 0
			total.to_totalEstimatedConsignorUnitPrice += num.estimatedConsignorUnitPrice * num.applicationQuantity
			total.to_totalContractPrice += num.contractUnitPrice * num.applicationQuantity

			const purchasePrice_sum = (detail?.nature === 1 || state?.type === 'editEstimatedPrice') ? num.formalPurchasePrice : num.estimatePurchasePrice
			total.to_totalPurchasePriceAndPurchasePrice += purchasePrice_sum > 0 ? num.applicationUnitPrice * num.applicationQuantity : 0
			total.to_totalPurchasePrice += purchasePrice_sum * num.applicationQuantity

			const factoryPrice_sum = (detail?.nature === 1 || state?.type === 'editEstimatedPrice') ? num.formalFactoryPrice : num.estimateFactoryPrice
			total.to_totalFactoryPriceAndFactory += factoryPrice_sum > 0 ? num.applicationUnitPrice * num.applicationQuantity : 0
			total.to_totalFactoryPrice += factoryPrice_sum * num.applicationQuantity

			total.to_ASapprove_totalPurchasePrice += num.estimatePurchasePrice * num.applicationQuantity
			total.to_ASapprove_totalFactoryPrice += num.estimateFactoryPrice * num.applicationQuantity
			total.to_totalQuantityAndPrice += num.applicationQuantity * num.applicationUnitPrice
			total.to_totalEstimatedAndPrice += num.estimatedPrice > 0 ? num.applicationQuantity * num.applicationUnitPrice : 0

			const totalAdjustAndPrice = Number(total.to_totalAdjustPrice) > 0 ? Number(total.to_totalAdjustPrice) - Number(total.to_totalPrice) : 0
			total.to_totalAdjustPriceAndPrice = totalAdjustAndPrice !== 0 ? `${totalAdjustAndPrice > 0 ? '+' : ''}${lodashToFixed(totalAdjustAndPrice)}` : '--'

			total.to_totalFixedUnitPrice += num.applicationQuantity * num.fixedUnitPrice
			total.to_totalFixedAndPrice +=
				num.fixedUnitPrice > 0 ? num.applicationQuantity * num.applicationUnitPrice : 0
			total.to_totalfixedPriceStand +=
				num.standardPrice > 0 ? num.applicationQuantity * num.fixedUnitPrice : 0
			total.to_fixedStand +=
				num.standardPrice > 0 ? num.applicationQuantity * num.standardPrice : 0
			total.to_totalStartPurchasePrice += num.initialPurchasePrice * num.applicationQuantity
		})
	}
	getSummary(querySelect?.showQuery ? querySelect?.rowList : rowSelect)
	total.to_applicationQuantity = `${total.to_applicationQuantity > 0 ? total.to_applicationQuantity : '--'}`
	total.to_approvedQuantity = `${total.to_approvedQuantity > 0 ? total.to_approvedQuantity : '--'}`
	total.to_price = total.to_totalPrice_stand > 0 && total.to_applicationQuantity_stand > 0 ? `${lodashToFixed((total.to_totalPrice_stand / total.to_applicationQuantity_stand - 1) * 100)}%` : '--'
	total.to_usedQty = total.to_usedQty?.toString()
	total.to_usedQtys = total.to_usedQtys?.toString()
	total.to_adjustPoint =
		total.to_totalAdjustPriceStand && total.to_adjustStand
			? `${lodashToFixed((total.to_totalAdjustPriceStand / total.to_adjustStand - 1) * 100)}%`
			: '--'
	total.to_adjustEstimatedPrice =
		total.to_totalEstimatedPriceStand && total.to_estimatedPriceStand
			? `${lodashToFixed((total.to_totalEstimatedPriceStand / total.to_estimatedPriceStand - 1) * 100)}%`
			: '--'
	// 毛利率
	total.to_grossMarginPrice = lodashToFixed(
		(1 -
			Number(
				total.to_totalPrice /
				(showExecutorUnitPrice ? total.to_totalExecutorUnitPrice : total.to_totalContractPrice)
			)) *
		100
	)
	total.to_grossMarginExecutorUnitPrice = lodashToFixed(
		(1 - Number(total.to_totalExecutorUnitPrice / total.to_totalContractPrice)) * 100
	)
	total.to_grossMarginAdjustPrice =
		total.to_totalAdjustPrice > 0
			? lodashToFixed(
				(1 -
					Number(
						total.to_totalAdjustPrice /
						(showExecutorUnitPrice ? total.to_totalExecutorUnitPrice : total.to_totalContractPrice)
					)) *
				100
			)
			: '--'
	total.to_grossMarginApproved = lodashToFixed(
		(1 -
			Number(
				total.to_totalApproved /
				(showExecutorUnitPrice ? total.to_totalExecutorUnitPrice : total.to_totalContractPrice)
			)) *
		100
	)
	// 二类商品
	total.to_factoryPrice = getNumToString(total.to_totalFactoryPriceAndFactory && total.to_totalFactoryPrice, total.to_totalFactoryPriceAndFactory, total.to_totalFactoryPrice)
	total.to_purchasePrice = getNumToString(total.to_totalPurchasePriceAndPurchasePrice && total.to_totalPurchasePrice, total.to_totalPurchasePriceAndPurchasePrice, total.to_totalPurchasePrice)
	// 提前发货申请-预估点位(采购价|出厂价)-取预估单对应值	
	total.to_adjustEstimatedPurchasePrice = ['ASapprove'].includes(state?.type)
		? getNumToString(total.to_totalEstimatedPrice && total.to_ASapprove_totalPurchasePrice, total.to_totalEstimatedPrice, total.to_ASapprove_totalPurchasePrice)
		: getNumToString(total.to_totalEstimatedPrice && total.to_totalPurchasePrice, total.to_totalEstimatedPrice, total.to_totalPurchasePrice)
	total.to_adjustEstimatedFactoryPrice = ['ASapprove'].includes(state?.type)
		? getNumToString(total.to_totalEstimatedPrice && total.to_ASapprove_totalFactoryPrice, total.to_totalEstimatedPrice, total.to_ASapprove_totalFactoryPrice)
		: getNumToString(total.to_totalEstimatedPrice && total.to_totalFactoryPrice, total.to_totalEstimatedPrice, total.to_totalFactoryPrice)
	total.to_adjustPointPurchasePrice = getNumToString(total.to_totalAdjustPrice && total.to_totalPurchasePrice, total.to_totalAdjustPrice, total.to_totalPurchasePrice)
	total.to_adjustPointFactoryPrice = getNumToString(total.to_totalAdjustPrice && total.to_totalFactoryPrice, total.to_totalAdjustPrice, total.to_totalFactoryPrice)
	total.to_adjustApplicationUnitPrice = getNumToString(total.to_totalAdjustPrice && total.to_totalQuantityAndPrice, total.to_totalAdjustPrice, total.to_totalQuantityAndPrice)
	total.to_estimatedApplicationUnitPrice = getNumToString(total.to_totalEstimatedPrice && total.to_totalEstimatedAndPrice, total.to_totalEstimatedPrice, total.to_totalEstimatedAndPrice)
	// 定价单价
	total.to_totalFixedUnitPrice = todoTask?.editableFieldTags?.includes('fixedUnitPrice') ? total.to_totalAdjustPrice : total.to_totalFixedUnitPrice
	const totalFixedUnitAndPrice =
		Number(total.to_totalFixedUnitPrice) > 0
			? Number(total.to_totalFixedUnitPrice) - Number(total.to_totalPrice)
			: 0
	total.to_totalFixedUnitPriceAndPrice = todoTask?.editableFieldTags?.includes('fixedUnitPrice')
		? total.to_totalAdjustPriceAndPrice
		: totalFixedUnitAndPrice !== 0
			? `${totalFixedUnitAndPrice > 0 ? '+' : ''}${lodashToFixed(totalFixedUnitAndPrice)}`
			: '--'
	total.to_fixedApplicationUnitPrice = todoTask?.editableFieldTags?.includes('fixedUnitPrice')
		? total.to_adjustApplicationUnitPrice
		: getNumToString(total.to_totalFixedUnitPrice && total.to_totalFixedAndPrice, total.to_totalFixedUnitPrice, total.to_totalFixedAndPrice)
	total.to_fixedPoint = todoTask?.editableFieldTags?.includes('fixedUnitPrice')
		? total.to_adjustPoint
		: getNumToString(total.to_totalfixedPriceStand && total.to_fixedStand, total.to_totalfixedPriceStand, total.to_fixedStand)
	total.to_fixedPointPurchasePrice = todoTask?.editableFieldTags?.includes('fixedUnitPrice')
		? total.to_adjustPointPurchasePrice
		: getNumToString(total.to_totalFixedUnitPrice && total.to_totalPurchasePrice, total.to_totalFixedUnitPrice, total.to_totalPurchasePrice)
	total.to_fixedPointFactoryPrice = todoTask?.editableFieldTags?.includes('fixedUnitPrice')
		? total.to_adjustPointFactoryPrice
		: getNumToString(total.to_totalFixedUnitPrice && total.to_totalFactoryPrice, total.to_totalFixedUnitPrice, total.to_totalFactoryPrice)
	total.to_purchaseApplicationStartPurchasePrice = getNumToString(total.to_totalPurchasePrice && total.to_totalStartPurchasePrice, total.to_totalPurchasePrice, total.to_totalStartPurchasePrice)

	return total
}

export const menuBtnType: Record<string, MenuItemType> = {
	'default-price': { key: '1', label: '申请单价', },
	'default-standard': { key: '2', label: '基准价', },
	'classII-purchase': { key: '3', label: '采购价', },
	'classII-producer': { key: '4', label: '出厂价', },
}

export const menuBtnFillType: Record<string, MenuItemType> = {
	'declarationType': { key: '1', label: '申报类型', },
	'resourceCategory': { key: '2', label: '资源品类', },
}

export const getMenuBtnList = (sceneType: number, todoTask: todoTaskType, natrue: number, type: string) => {
	const todoTaskTags = {
		adjustPrice: todoTask.editableFieldTags?.includes('adjustPrice'),
		applicationUnitPrice: visibleFieldTags(todoTask, 'applicationUnitPrice'),
		standardPrice: visibleFieldTags(todoTask, 'standardPrice'),
		factoryPrice: visibleFieldTags(todoTask, 'factoryPrice'),
		purchasePrice: todoTask.visibleFieldTags?.includes('purchasePrice'),
		declarationType: todoTask.editableFieldTags?.includes('declarationType'),
		resourceCategory: todoTask.editableFieldTags?.includes('resourceCategory'),
		estimatedUnitPrice: todoTask.editableFieldTags?.includes('estimatedUnitPrice'),

	}
	const menuBtnAdjust = [
		todoTaskTags.adjustPrice && todoTaskTags.applicationUnitPrice,
		[1, 2, 3, 6].includes(sceneType ?? 0) && todoTaskTags.adjustPrice && todoTaskTags.standardPrice,
		sceneType === 5 && todoTaskTags.adjustPrice && todoTaskTags.purchasePrice,
		sceneType === 5 && todoTaskTags.adjustPrice && todoTaskTags.factoryPrice && !todoTaskTags.purchasePrice
	]

	const menuBtnEstimated = [
		todoTaskTags.estimatedUnitPrice,
		[1, 2, 3, 6].includes(sceneType ?? 0) && todoTaskTags.estimatedUnitPrice,
		sceneType === 5 && todoTaskTags.estimatedUnitPrice && todoTaskTags.purchasePrice,
		sceneType === 5 && todoTaskTags.estimatedUnitPrice && !todoTaskTags.purchasePrice,
	]

	const menuBtnEditEstimated = [
		true,
		[1, 2, 3, 6].includes(sceneType ?? 0),
		[5].includes(sceneType ?? 0),
		false,
	]

	const menuBtnFill = [
		todoTaskTags.declarationType,
		todoTaskTags.resourceCategory,
	]
	const menuBtnList: MenuItemType[] = []
	const menuBtnFillList: MenuItemType[] = []

	if (['approve'].includes(type) && natrue === 1) {
		menuBtnAdjust.map((i: boolean | undefined, index: number) => {
			if (i) {
				menuBtnList.push(Object.values(menuBtnType)[index])
			}
		})
	}
	if ((['approve'].includes(type) && natrue === 2) || ['ASapprove'].includes(type)) {
		menuBtnEstimated.map((i: boolean | undefined, index: number) => {
			if (i) {
				// 放开限制-提前发货
				menuBtnList.push(Object.values(menuBtnType)[index])
			}
		})
	}
	if (['estimatedPrice', 'editEstimatedPrice'].includes(type)) {
		menuBtnEditEstimated.map((i: boolean | undefined, index: number) => {
			if (i) {
				menuBtnList.push(Object.values(menuBtnType)[index])
			}
		})
	}
	menuBtnFill.map((i: boolean | undefined, index: number) => {
		if (i) {
			menuBtnFillList.push(Object.values(menuBtnFillType)[index])
		}
	})
	return { menuBtnList, menuBtnFillList }
}

const excelRound = (val: excelRoundType, num: number) => {
	const factor = Math.pow(10, Number(val.roundNumber))
	const totalNum = val.roundSelectType === 1 ? (Number(num) * (Number(val.roundValue) / 100)) : (Number(num) / (Number(val.roundValue) / 100))
	if (val.roundType === 1) {
		const ROUND = (Math.round(totalNum * factor) / factor).toFixed(2)
		return ROUND
	} else {
		const ROUNDUP = (Math.ceil(totalNum * factor) / factor).toFixed(2)
		return ROUNDUP
	}
}

export const getAdjustRowPrice = (
	row: Item,
	type: string,
	val: excelRoundType,
	nature: number,
	title: string
) => {
	if (!['declarationType', 'resourceCategory'].includes(type)) {
		// 调整数值
		const price: Record<string, string> = {
			'default-price': excelRound(val, row.applicationUnitPrice), // 申请单价
			'default-standard': excelRound(val, row.standardPrice), // 基准价
			'classII-purchase': excelRound(val, nature === 1 ? row.formalPurchasePrice : row.estimatePurchasePrice), // 采购价
			'classII-producer': excelRound(val, nature === 1 ? row.formalFactoryPrice : row.estimateFactoryPrice), // 出厂价
		}
		const newPrice = type === 'default-standard' && !row.standardPrice ? title == '调价' ? row.adjustPrice : row.estimatedPrice : price[type]
		return {
			...row,
			[title == '调价' ? 'adjustPrice' : 'estimatedPrice']: newPrice
		}
	} else {
		return {
			...row,
			[type]: val.selectValue ? val.selectValue : type === 'declarationType' ? row.declarationType : row.resourceCategory
		}
	}
}