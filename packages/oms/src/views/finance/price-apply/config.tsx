import { Schema } from '@/components/form-render'
import { crossSystem, getBtnJurisdiction, getDictInfo, showStringByLength } from '@/utils/common'
import { STRUCTURE } from '@/utils/dict.handler'
import { ColumnsType, message } from '@shared/deps/antd'
import { Columns, ColumnsConfig } from './interface'
import { IResponseData } from '@/interface/api'
import { getAdvancePage, getContractPage, getExport, getExportContract, getExportEXT, getExtensionPage, getPage } from '@/api/finance/price-apply'
import dayjs from '@shared/deps/dayjs'
import modules from './style.module.scss'
import { Tooltip, Typography } from '@shared/deps/antd'
import { QuestionCircleOutlined } from '@ant-design/icons'
import OverLine from '@/components/overLine'
import { getSystemToken } from '@/api/login'
import { ShowLineUpload } from './components/const'
import { isNumber } from '@shared/deps/lodash'

const dictKey = [
	'finance_price_application_status',
	'finance_price_application_scene_type',
	'commodity_product_line_value',
	'finance_price_application_extension_application_status',
	'finance_price_application_advance_delivery_application_status',
	'finance_price_application_extension_classification',
	'finance_price_application_extension_application_extension_mode',
	'channel_commercial_area_location',
]

const dict = await getDictInfo(dictKey.toString(), false, STRUCTURE.OBJECT_MAP)

const applyTabs = [
	{ key: 'prices', label: '价格申请' },
	{ key: 'extension', label: '延期申请' },
	{ key: 'advanceshipment', label: '提前发货申请' },
	{ key: 'contract', label: '合同生成价' },

]

const bntList = [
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
	'作废'
]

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

const tableScrollX: Record<string, number> = {
	'1': 2400,
	'2': 2350,
	'3': 1900
}

export const getPriceStatusColor = (status: number) => {
	const obj: { [key: number]: string } = {
		21: '#F3B617', // 待提交
		22: '#503FA6', // 审批中
		23: '#F03C3C', // 已驳回
		24: '#45AF2E', // 已通过
		33: '#B0AEB9', // 已失效
		39: '#B0AEB9', // 已作废
		68: '#B0AEB9', // 已禁用
		70: '#45AF2E', // 生效中
		73: '#B0AEB9' // 已取消
	}
	return obj[status]
}

enum EX_MODE {
	DAYS = '指定天数',
	DATE = '指定日期'
}

const properties: (tabs: string) => Schema = tabs => {
	const inputList: Record<string, Schema> = {
		prices: {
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
					options: dict?.map?.finance_price_application_status ?? []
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
					options: dict?.map?.finance_price_application_advance_delivery_application_status ?? []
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
					options: dict?.map?.finance_price_application_scene_type ?? []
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
			isExtendable: {
				type: 'string',
				title: '允许延期',
				widget: 'select',
				placeholder: '请选择是否完结',
				props: {
					allowClear: true,
					options: [
						{ label: '是', value: 1 },
						{ label: '否', value: 0 }
					]
				}
			},
			extensionApplicationStatusList: {
				type: 'string',
				title: '延期申请',
				widget: 'select',
				placeholder: '请选择延期申请状态',
				props: {
					mode: 'multiple',
					maxTagCount: 'responsive',
					optionFilterProp: 'label',
					allowClear: true,
					options: dict?.map?.finance_price_application_extension_application_status ?? []
				}
			},
			ownerNameAllLike: {
				title: '所属人',
				type: 'string',
				widget: 'input',
				max: 100,
				placeholder: '请输入所属人'
			},
			projectCodeAllLike: {
				title: '项目编号',
				type: 'string',
				widget: 'input',
				max: 100,
				placeholder: '请输入项目编号'
			},
			projectNameAllLike: {
				title: '项目名称',
				type: 'string',
				widget: 'input',
				max: 100,
				placeholder: '请输入项目名称'
			},
			areaList: {
				type: 'array',
				title: '地区',
				widget: 'select',
				placeholder: '请选择地区',
				props: {
					mode: 'multiple',
					maxTagCount: 'responsive',
					optionFilterProp: 'label',
					allowClear: true,
					options: [
						// { label: '总部', value: '总部' },
						...(dict?.map?.channel_commercial_area_location?.map((v: any) => ({ ...v, value: v.label })) ?? [])
					]
				}
			},
		},
		extension: {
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
					options: dict?.map?.finance_price_application_extension_application_status ?? []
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
					options: dict?.map?.finance_price_application_scene_type ?? []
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
			areaList: {
				type: 'array',
				title: '地区',
				widget: 'select',
				placeholder: '请选择地区',
				props: {
					mode: 'multiple',
					maxTagCount: 'responsive',
					optionFilterProp: 'label',
					allowClear: true,
					options: [
						// { label: '总部', value: '总部' },
						...(dict?.map?.channel_commercial_area_location?.map((v: any) => ({ ...v, value: v.label })) ?? [])
					]
				}
			},
		},
		advanceshipment: {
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
					options: dict?.map?.finance_price_application_extension_application_status ?? []
				}
			},
			estimateStatusList: {
				type: 'string',
				title: '预估价状态',
				widget: 'select',
				placeholder: '请选择预估价状态',
				props: {
					mode: 'multiple',
					maxTagCount: 'responsive',
					optionFilterProp: 'label',
					allowClear: true,
					options: dict?.map?.finance_price_application_status?.filter((i: { label: string }) =>
						['生效中', '已失效', '已禁用', '已作废'].includes(i.label)
					)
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
					options: dict?.map?.finance_price_application_scene_type ?? []
				}
			},
			priceApplicationApplicantNameAllLike: {
				title: '价格申请方',
				type: 'string',
				widget: 'input',
				placeholder: '请输入价格申请方'
			},
			areaList: {
				type: 'array',
				title: '地区',
				widget: 'select',
				placeholder: '请选择地区',
				props: {
					mode: 'multiple',
					maxTagCount: 'responsive',
					optionFilterProp: 'label',
					allowClear: true,
					options: [
						// { label: '总部', value: '总部' },
						...(dict?.map?.channel_commercial_area_location?.map((v: any) => ({ ...v, value: v.label })) ?? [])
					]
				}
			},
		},
		contract: {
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
					options: dict?.map?.finance_price_application_status ?? []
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
					options: dict?.map?.finance_price_application_advance_delivery_application_status ?? []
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
			isExtendable: {
				type: 'string',
				title: '允许延期',
				widget: 'select',
				placeholder: '请选择是否完结',
				props: {
					allowClear: true,
					options: [
						{ label: '是', value: 1 },
						{ label: '否', value: 0 }
					]
				}
			},
			extensionApplicationStatusList: {
				type: 'string',
				title: '延期申请',
				widget: 'select',
				placeholder: '请选择延期申请状态',
				props: {
					mode: 'multiple',
					maxTagCount: 'responsive',
					optionFilterProp: 'label',
					allowClear: true,
					options: dict?.map?.finance_price_application_extension_application_status ?? []
				}
			},
			ownerNameAllLike: {
				title: '所属人',
				type: 'string',
				widget: 'input',
				max: 100,
				placeholder: '请输入所属人'
			},
			projectCodeAllLike: {
				title: '项目编号',
				type: 'string',
				widget: 'input',
				max: 100,
				placeholder: '请输入项目编号'
			},
			projectNameAllLike: {
				title: '项目名称',
				type: 'string',
				widget: 'input',
				max: 100,
				placeholder: '请输入项目名称'
			}
		},
	}
	return inputList[tabs]
}

const renderDateTime = (time?: number) => time ? dayjs(time).format('YYYY-MM-DD HH:mm:ss') : '--'


const columns = (config: ColumnsConfig) => {
	const { tabs, Operate } = config
	const columnsList: Record<string, ColumnsType<Columns>> = {
		prices: [
			{
				width: 60,
				fixed: true,
				title: '序号',
				align: 'center',
				render: (value, obj, index) => index + 1
			},
			{
				title: '操作',
				fixed: true,
				width: 300,
				render: (value, obj) => {
					return <Operate tabKey={tabs} {...obj} />
				}
			},
			{
				title: '状态',
				dataIndex: 'status',
				width: 150,
				render: (text: number, record) => (
					<div>
						<span style={{ color: getPriceStatusColor(text), fontWeight: 'bold' }}>
							{dict?.finance_price_application_status?.[text ?? '']}
						</span>
						{text == 22 ? (
							<div style={{ fontSize: '12px', color: '#666666' }}>
								({showStringByLength(record.processInstanceName ?? '', 8)})
							</div>
						) : null}
					</div>
				)
			},
			{
				title: '产品线',
				width: 100,
				dataIndex: 'productLineValue',
				render: (text: number, record) => dict?.commodity_product_line_value?.[text ?? '']
			},
			{
				title: <span>价格单号</span>,
				// width: nature ? '170px' : '130px',
				width: 170,
				dataIndex: 'code',
				render: (text: number, record) => (
					<div>
						{record.nature === 2 && (
							<span style={{ position: 'absolute' }} className={modules.estimatedTip}>
								预估
							</span>
						)}
						{/* <span style={{ marginLeft: nature ? '40px' : '0px' }}>{text}</span> */}
						<span style={{ marginLeft: record.nature === 2 ? '40px' : '0px' }}>{text}</span>
					</div>
				)
			},
			{
				title: '价格编号',
				width: 190,
				dataIndex: 'priceCode',
				render: (text: string) => (text ? text : '--')
			},
			{
				title: '允许延期',
				width: 150,
				dataIndex: 'isExtendable',
				render: (text: number | undefined, record) => {
					return (
						<div>
							<div>{isNumber(text) ? (text ? '是' : '否') : '--'}</div>
							{record?.extensionDescription && (
								<div style={{ fontSize: '12px', color: '#666666' }}>
									<OverLine overLine={1}>{`(${record.extensionDescription})`}</OverLine>
								</div>
							)}
						</div>
					)
				}
			},
			{
				title: '延期申请',
				dataIndex: 'extensionApplicationStatus',
				width: 150,
				render: (text: number, record) => (
					<div>
						{record.extensionApplicationStatus ? (
							<div>
								<div style={{ color: getPriceStatusColor(text), fontWeight: 'bold' }}>
									{dict?.finance_price_application_extension_application_status?.[text ?? '']}
								</div>
								<div style={{ color: '#666666', fontSize: '12px' }}>
									{`(已申请: ${record.extendTimes ?? 0}次)`}
								</div>
							</div>
						) : (
							'--'
						)}
					</div>
				)
			},
			{
				title: (
					<>
						<span>是否完结</span>
						<span style={{ marginLeft: '5px' }}>
							<Tooltip
								color="#fff"
								styles={{
									body: {
										color: '#333'
									},
									root: {
										maxWidth: '450px'
									}
								}}
								trigger="hover"
								arrow={{ pointAtCenter: false }}
								placement="top"
								title="完结：价格申请单所有商品可用数量=0"
							>
								<QuestionCircleOutlined />
							</Tooltip>
						</span>
					</>
				),
				width: 120,
				dataIndex: 'isFinished',
				render: (text: string) => (text ? '是' : '否')
			},
			{
				title: '提前发货申请',
				dataIndex: 'advanceDeliveryApplicationStatus',
				width: 130,
				render: (text: number) =>
					text ? (
						<span style={{ color: getPriceStatusColor(text), fontWeight: 'bold' }}>
							{dict?.finance_price_application_advance_delivery_application_status?.[text ?? ''] ?? ''}
						</span>
					) : (
						'--'
					)
			},
			{
				title: '特批',
				dataIndex: 'specialApproval',
				width: 60,
				render: (text: string) => (text ? '是' : '否')
			},
			{
				title: '场景类型',
				width: 110,
				dataIndex: 'sceneType',
				render: (text: number) => dict?.finance_price_application_scene_type?.[text ?? '']
			},
			{
				title: '项目编号',
				width: 200,
				dataIndex: 'projectCode',
				render: (text: string, record) => <OverLine overLine={1}>{text ? text : '--'}</OverLine>
			},
			{
				title: '项目名称',
				width: 300,
				dataIndex: 'projectName',
				render: (text: string, record) => <OverLine overLine={1}>{text ? text : '--'}</OverLine>
			},
			{
				title: '申请方',
				width: 230,
				dataIndex: 'applicantName',
				render: (text: string) => showStringByLength(text, 12)
			},
			{
				title: '申请时间',
				dataIndex: 'applicationTime',
				width: 180,
				render: (_: any, record) => (
					<>{renderDateTime(record.applicationTime)}</>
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
				width: 180,
				render: (_: any, record) => (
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
				width: 180,
				render: (_: any, record) => (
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
				width: 120,
				dataIndex: 'ownerName',
				render: (text: string) => showStringByLength(text, 5)
			},
			{
				title: '所属组织',
				width: 230,
				dataIndex: 'ownerOrgName',
				render: (text: string) => showStringByLength(text, 12)
			}
		],
		extension: [
			{
				title: '序号',
				dataIndex: 'id',
				width: 60,
				fixed: true,
				render: (text: string, record, index: number) => <>{index + 1}</>
			},
			{
				title: '操作',
				fixed: true,
				width: 250,
				render: (value, record) => {
					return <Operate tabKey={tabs} {...record} />
				}
			},
			{
				title: '状态',
				dataIndex: 'status',
				width: 150,
				render: (text: number, record) => (
					<div>
						<span style={{ color: getPriceStatusColor(text), fontWeight: 'bold' }}>
							{dict?.finance_price_application_extension_application_status?.[text ?? '']}
						</span>
						{text == 22 ? (
							<div style={{ fontSize: '12px', color: '#666666' }}>
								({showStringByLength(record.processInstanceName ?? '', 8)})
							</div>
						) : null}
					</div>
				)
			},
			{
				title: '延期方式',
				width: 120,
				dataIndex: 'extensionMode',
				render: (text: string) =>
					text
						? dict?.finance_price_application_extension_application_extension_mode?.[text ?? ''] ?? EX_MODE.DAYS
						: EX_MODE.DAYS
			},
			{
				title: '延期信息',
				width: 150,
				dataIndex: 'extensionMode',
				render: (text: string, record: any) => {
					const extensionModeval = text
						? dict?.finance_price_application_extension_application_extension_mode?.[text ?? ''] ?? EX_MODE.DAYS
						: EX_MODE.DAYS
					if (extensionModeval === EX_MODE.DAYS) {
						return `延期${record.extensionDays ?? 60}天`
					}
					if (extensionModeval === EX_MODE.DATE) {
						const extensionDate = record.extensionDate
							? dayjs(record.extensionDate).format('YYYY-MM-DD')
							: ''
						return `延期至${extensionDate}`
					}
					return text ?? ''
				}
			},
			{
				title: '申请原因',
				width: 250,
				dataIndex: 'applicationReason',
				render: (text: string) => <OverLine overLine={1}>{text}</OverLine>
			},
			{
				title: '补充合同',
				width: 300,
				dataIndex: 'consultInfo',
				render: (text: string, record: any) => {
					//  项目价 & 二类商品 => --
					const { supplementaryContractOption, contractFileVO = {}, contractId, contractName, contractOption } = record ?? {}

					// 创建InlineUpload组件的公共配置
					const renderInlineUpload = (label: string) => {
						return Object.keys(contractFileVO ?? {})?.length ? (
							<div style={{ display: 'flex' }}>
								<span style={{ color: '#9D9D9D', fontWeight: 'bold', marginRight: '4px' }}>{label}</span>
								<ShowLineUpload value={contractFileVO} width={200} len={8}></ShowLineUpload>
							</div>
						) : (
							'--'
						)
					}

					// 渲染合同名称
					const renderContractName = (label: string) => (
						<div>
							<span style={{ color: '#9D9D9D', fontWeight: 'bold', marginRight: '4px' }}>{label}</span>
							<Typography.Link
								onClick={async () => {
									try {
										const systemToken = await getSystemToken(2);
										crossSystem('crm', systemToken.data, {
											path: '/contract/sign/contract-detail',
											options: { state: { id: record.contractId ?? 0 } }
										})
									} catch (error) {
										message.error('跳转失败，请稍后重试');
									}
								}
								}
							>
								<span> {showStringByLength(contractName ?? '', 12)}</span>
							</Typography.Link>
						</div>
					)

					// 根据不同的选项返回不同的渲染结果
					switch (supplementaryContractOption) {
						case 3:
							if (contractOption === 1) {
								return renderContractName('已有合同: ')
							} else if (contractOption === 2) {
								return renderInlineUpload('已有合同: ')
							}
							return '--'
						case 1:
							return renderContractName('关联合同: ')
						case 2:
							return renderInlineUpload('合同文件: ')
						default:
							return '--'
					}
				}
			},
			{
				title: '申请人',
				dataIndex: 'applicantName',
				width: 120,
				render: (text: string, record) => showStringByLength(record.applicantName ?? '', 5)
			},
			{
				title: '申请时间',
				dataIndex: 'applicationTime',
				width: 180,
				render: (_: any, record) => (
					<>{renderDateTime(record.applicationTime)}</>
				),
				sorter: (a: any, b: any) => {
					const aTime = +new Date(a.applicationTime)
					const bTime = +new Date(b.applicationTime)
					return aTime - bTime
				}
			},
			{
				title: <span>价格单号</span>,
				width: 170,
				dataIndex: 'code',
				render: (text: number, record) => (
					<div>
						{record.nature === 2 && (
							<span style={{ position: 'absolute' }} className={modules.estimatedTip}>
								预估
							</span>
						)}
						<span style={{ marginLeft: record.nature === 2 ? '40px' : '0px' }}>{text}</span>
					</div>
				)
			},
			{
				title: '价格编号',
				width: 190,
				dataIndex: 'priceCode',
				render: (text: string, record) => <Operate tabKey={tabs} {...record} selectFun={'priceCode'} />
			},
			{
				title: '批复日期',
				dataIndex: 'approvedDate',
				width: 190,
				render: (_: any, record: any) => (
					<>{record.approvedDate ? dayjs(record.approvedDate).format('YYYY-MM-DD HH:mm:ss') : '--'}</>
				),
				sorter: (a: any, b: any) => {
					const aTime = +new Date(a.approvedDate)
					const bTime = +new Date(b.approvedDate)
					return aTime - bTime
				}
			},
			{
				title: '延期前有效期',
				dataIndex: 'endTimeBeforeExtension',
				width: 190,
				render: (_: any, record) => (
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
				width: 110,
				dataIndex: 'extendTimes'
			},
			{
				title: '场景类型',
				width: 110,
				dataIndex: 'sceneType',
				render: (text: number) => dict?.finance_price_application_scene_type?.[text ?? '']
			},
			{
				title: '价格申请方',
				width: 220,
				dataIndex: 'priceApplicationApplicantName',
				render: (text: string) => showStringByLength(text, 12)
			},
			{
				title: '项目编号',
				width: 130,
				dataIndex: 'projectCode'
			},
			{
				title: '项目名称',
				width: 180,
				dataIndex: 'projectName',
				render: (text: string) => showStringByLength(text, 12)
			},
			{
				title: '战略项目编号',
				width: 130,
				dataIndex: 'strategicProjectCode'
			},
			{
				title: '战略项目名称',
				width: 180,
				dataIndex: 'strategicProjectName',
				render: (text: string) => showStringByLength(text, 12)
			}
		],
		advanceshipment: [
			{
				title: '序号',
				dataIndex: 'id',
				width: 60,
				fixed: true,
				render: (text: string, record, index: number) => <>{index + 1}</>
			},
			{
				title: '操作',
				fixed: true,
				width: 325,
				render: (text: Array<string>, record) => {
					return <Operate tabKey={tabs} {...record} />
				}
			},
			{
				title: '状态',
				dataIndex: 'status',
				width: 150,
				render: (text: number, record) => (
					<div>
						<span style={{ color: getPriceStatusColor(text), fontWeight: 'bold' }}>
							{dict?.finance_price_application_advance_delivery_application_status?.[text ?? '']}
						</span>
						{text == 22 ? (
							<div style={{ fontSize: '12px', color: '#666666' }}>
								({showStringByLength(record.processInstanceName ?? '', 8)})
							</div>
						) : null}
					</div>
				)
			},
			{
				title: '预估价状态',
				dataIndex: 'estimateStatus',
				width: 120,
				render: (text: number, record) => (
					<div>
						<span style={{ color: getPriceStatusColor(text), fontWeight: 'bold' }}>
							{text ? dict?.finance_price_application_status?.[text ?? ''] : '--'}
						</span>
					</div>
				)
			},
			{
				title: '预计发货时间',
				dataIndex: 'estimateDeliveryTime',
				width: 180,
				render: (_: any, record) => (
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
				width: 250,
				dataIndex: 'applicationReason',
				render: (text: string) => <OverLine overLine={1}>{text}</OverLine>
			},
			{
				title: '申请人',
				dataIndex: 'applicantName',
				width: 120,
				render: (text: string, record) => showStringByLength(record.applicantName ?? '', 5)
			},
			{
				title: '申请时间',
				dataIndex: 'applicationTime',
				width: 180,
				render: (_: any, record) => (
					<>{renderDateTime(record.applicationTime)}</>
				),
				sorter: (a: any, b: any) => {
					const aTime = +new Date(a.applicationTime)
					const bTime = +new Date(b.applicationTime)
					return aTime - bTime
				}
			},
			{
				title: <span>价格单号</span>,
				width: 170,
				dataIndex: 'code',
				render: (text: number, record) => (
					<div>
						{record.nature === 2 && (
							<span style={{ position: 'absolute' }} className={modules.estimatedTip}>
								预估
							</span>
						)}
						<Operate tabKey={tabs} {...record} selectFun={'code'} />
					</div>
				)
			},
			{
				title: '价格编号',
				width: 190,
				dataIndex: 'priceCode',
				render: (text: string) => (text ? text : '--')
			},
			{
				title: '场景类型',
				width: 110,
				dataIndex: 'sceneType',
				render: (text: number) => dict?.finance_price_application_scene_type?.[text ?? '']
			},
			{
				title: '价格申请方',
				width: 220,
				dataIndex: 'priceApplicationApplicantName',
				render: (text: string) => showStringByLength(text, 12)
			}
		],
		contract: [
			{
				width: 60,
				fixed: true,
				title: '序号',
				align: 'center',
				render: (value, obj, index) => index + 1
			},
			{
				title: '操作',
				fixed: true,
				width: 300,
				render: (value, obj) => {
					return <Operate tabKey={tabs} {...obj} />
				}
			},
			{
				title: '状态',
				dataIndex: 'status',
				width: 150,
				render: (text: number, record) => (
					<div>
						<span style={{ color: getPriceStatusColor(text), fontWeight: 'bold' }}>
							{dict?.finance_price_application_status?.[text ?? ''] ?? ''}
						</span>
						{text == 22 ? (
							<div style={{ fontSize: '12px', color: '#666666' }}>
								({showStringByLength(record.processInstanceName ?? '', 8)})
							</div>
						) : null}
					</div>
				)
			},
			{
				title: '产品线',
				width: 100,
				dataIndex: 'productLineValue',
				render: (text: number, record) => dict?.commodity_product_line_value?.[text ?? ''] ?? ''
			},
			{
				title: <span>价格单号</span>,
				// width: nature ? '170px' : '130px',
				width: 170,
				dataIndex: 'code',
				render: (text: number, record) => (
					<div>
						{record.nature === 2 && (
							<span style={{ position: 'absolute' }} className={modules.estimatedTip}>
								预估
							</span>
						)}
						{/* <span style={{ marginLeft: nature ? '40px' : '0px' }}>{text}</span> */}
						<span style={{ marginLeft: record.nature === 2 ? '40px' : '0px' }}>{text}</span>
					</div>
				)
			},
			{
				title: '价格编号',
				width: 190,
				dataIndex: 'priceCode',
				render: (text: string) => (text ? text : '--')
			},
			{
				title: '允许延期',
				width: 150,
				dataIndex: 'isExtendable',
				render: (text: number | undefined, record) => {
					return (
						<div>
							<div>{isNumber(text) ? (text ? '是' : '否') : '--'}</div>
							{record?.extensionDescription && (
								<div style={{ fontSize: '12px', color: '#666666' }}>
									<OverLine overLine={1}>{`(${record.extensionDescription})`}</OverLine>
								</div>
							)}
						</div>
					)
				}
			},
			{
				title: '延期申请',
				dataIndex: 'extensionApplicationStatus',
				width: 150,
				render: (text: number, record) => (
					<div>
						{record.extensionApplicationStatus ? (
							<div>
								<div style={{ color: getPriceStatusColor(text), fontWeight: 'bold' }}>
									{dict?.finance_price_application_extension_application_status?.[text ?? ''] ?? ''}
								</div>
								<div style={{ color: '#666666', fontSize: '12px' }}>
									{`(已申请: ${record.extendTimes ?? 0}次)`}
								</div>
							</div>
						) : (
							'--'
						)}
					</div>
				)
			},
			{
				title: (
					<>
						<span>是否完结</span>
						<span style={{ marginLeft: '5px' }}>
							<Tooltip
								color="#fff"
								styles={{
									body: {
										color: '#333'
									},
									root: {
										maxWidth: '450px'
									}
								}}
								trigger="hover"
								arrow={{ pointAtCenter: false }}
								placement="top"
								title="完结：价格申请单所有商品可用数量=0"
							>
								<QuestionCircleOutlined />
							</Tooltip>
						</span>
					</>
				),
				width: 120,
				dataIndex: 'isFinished',
				render: (text: string) => (text ? '是' : '否')
			},
			{
				title: '提前发货申请',
				dataIndex: 'advanceDeliveryApplicationStatus',
				width: 130,
				render: (text: number) =>
					text ? (
						<span style={{ color: getPriceStatusColor(text), fontWeight: 'bold' }}>
							{dict?.finance_price_application_advance_delivery_application_status?.[text ?? ''] ?? ''}
						</span>
					) : (
						'--'
					)
			},
			{
				title: '特批',
				dataIndex: 'specialApproval',
				width: 60,
				render: (text: string) => (text ? '是' : '否')
			},
			{
				title: '场景类型',
				width: 110,
				dataIndex: 'sceneType',
				render: (text: number) => dict?.finance_price_application_scene_type?.[text ?? ''] ?? ''
			},
			{
				title: '项目编号',
				width: 200,
				dataIndex: 'projectCode',
				render: (text: string, record) => <OverLine overLine={1}>{text ? text : '--'}</OverLine>
			},
			{
				title: '项目名称',
				width: 300,
				dataIndex: 'projectName',
				render: (text: string, record) => <OverLine overLine={1}>{text ? text : '--'}</OverLine>
			},
			{
				title: '申请方',
				width: 230,
				dataIndex: 'applicantName',
				render: (text: string) => showStringByLength(text, 12)
			},
			{
				title: '申请时间',
				dataIndex: 'applicationTime',
				width: 180,
				render: (_: any, record) => (
					<>{renderDateTime(record.applicationTime)}</>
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
				width: 180,
				render: (_: any, record) => (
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
				width: 180,
				render: (_: any, record) => (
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
				width: 120,
				dataIndex: 'ownerName',
				render: (text: string) => showStringByLength(text, 5)
			},
			{
				title: '所属组织',
				width: 230,
				dataIndex: 'ownerOrgName',
				render: (text: string) => showStringByLength(text, 12)
			}
		],
	}
	return columnsList[tabs]
}

const pricePage: Record<string, (data: object) => Promise<IResponseData<any>>> = {
	prices: getPage,
	extension: getExtensionPage,
	advanceshipment: getAdvancePage,
	contract: getContractPage
}

const exportUrl: Record<string, (data: object) => Promise<IResponseData<any>>> = {
	prices: getExport,
	extension: getExportEXT,
	contract: getExportContract
}

const timeObject = [
	'startTime',
	'endTime',
	'endTimeBeforeExtension',
	'estimateDeliveryTime',
	'applicationTime'
]

const getParamsTime: (val: string, type?: boolean) => string | null = (val, type) => {
	if (!val) {
		return null
	}
	const time = dayjs(val).format('YYYY-MM-DD') + ` ${type ? '23:59:59' : '00:00:00'}`
	return time
}
const COL_SUMMRY: Record<string, string> = {
	操作: 'status',
	关联订单: 'orderInfoCode',
	关联报价单: 'quotationCode',
	商品型号: 'commodityModel',
	商品编码: 'commodityCode',
	生产用编码: 'productionCode',
	单位: 'unit',
	是否标品: 'attribute',
	是否定制: 'isCustomizable',
	使用政策: 'policyPriceName',
	'政策单价(元)': 'policyPrice',
	'申请单价(元)': 'applicationUnitPrice',
	申请数量: 'applicationQuantity',
	'申请总额(元)': 'totalPrice',
	批复数量: 'approvedQuantity',
	'批复单价(元)': 'approvedUnitPrice',
	'批复总额(元)': 'totalApproved',
	'浮动点位(基于基准价)': 'price',
	已用数量: 'usedQty',
	可用数量: 'usedQtys',
	'批复提货方单价(元)': 'approvedConsignorUnitPrice',
	'批复提货方总额(元)': 'totalApprovedConsignorUnitPrice',
	'提货方单价(元)': 'consignorUnitPrice',
	'提货方总额(元)': 'totalConsignorUnitPrice',
	'执行方单价(元)': 'executorUnitPrice',
	'执行方总额(元)': 'totalExecutorUnitPrice',
	'调整单价(元)': 'adjustPrice',
	'调整总额(元)': 'totalAdjustPrice',
	'调整点位(基于基准价)': 'adjustPoint',
	'预估单价(元)': 'estimatedPrice',
	'预估总额(元)': 'totalEstimatedPrice',
	'预估点位(基于基准价)': 'adjustEstimatedPrice',
	'预估提货方单价(元)': 'estimatedConsignorUnitPrice',
	'预估提货方总额(元)': 'totalEstimatedConsignorUnitPrice',
	'合同单价(元)': 'contractUnitPrice',
	'合同总额(元)': 'totalContractPrice',
	相近机型型号: 'similarModel',
	相近机型编码: 'similarCode',
	申报类型: 'declarationType',
	资源品类: 'resourceCategory',
	询价单号: 'consultCode',
	'浮动点位(基于采购价)': 'purchasePrice',
	'浮动点位(基于出厂价)': 'factoryPrice',
	'预估点位(基于采购价)': 'adjustEstimatedPurchasePrice',
	'预估点位(基于出厂价)': 'adjustEstimatedFactoryPrice',
	'调整点位(基于采购价)': 'adjustPointPurchasePrice',
	'调整点位(基于出厂价)': 'adjustPointFactoryPrice',
	'调整差价(元)(相比申请单价)': 'adjustDifferenceApplicationUnitPrice',
	'调整点位(基于申请单价)': 'adjustApplicationUnitPrice',
	'预估差额(元)(相比申请单价)': 'estimatedDifferenceApplicationUnitPrice',
	'预估点位(基于申请单价)': 'estimatedApplicationUnitPrice',
	'调整差额(元)(相比申请总额)': 'totalAdjustPriceAndPrice',
	'定价单价(元)': 'fixedUnitPrice',
	'定价差价(元)(相比申请单价)': 'adjustDifferenceApplicationUnitPrice',
	'定价总额(元)': 'totalFixedUnitPrice',
	'定价差额(元)(相比申请总额)': 'totalFixedUnitPriceAndPrice',
	'定价点位(基于申请单价)': 'fixedApplicationUnitPrice',
	'定价点位(基于基准价)': 'fixedPoint',
	'定价点位(基于采购价)': 'fixedPointPurchasePrice',
	'定价点位(基于出厂价)': 'fixedPointFactoryPrice',
	'采购价(元)': 'purchasePrice',
	'采购差价(元)(相比初始采购价)': 'purchaseDifferenceApplicationStartPurchasePrice',
	'采购差额(元)(相比初始采购总额)': 'purchaseDifferenceApplicationStartPurchasePriceTotal',
	'采购点位(基于初始采购价)': 'purchaseApplicationStartPurchasePrice',
	评审单号: 'reviewNum',
	机组型号: 'unitModel',
	设备编号: 'deviceNum'
}


const operateMsg: Record<string, Record<string, string>> = {
	prices: { title: '禁用价格申请单', success: '禁用价格申请单成功', warningMsg: '禁用失败，请检查!' },
	advanceshipment: { title: '禁用预估价', success: '禁用预估价格申请单成功', warningMsg: '禁用失败，请检查!' },
	contract: { title: '禁用价格申请单', success: '禁用价格申请单成功', warningMsg: '禁用失败，请检查!' },
	pricesON: { title: '启用失败', success: '启用价格申请单成功', warningMsg: '启用失败，请检查!' },
	pricesOFF: { title: '启用失败', success: '启用价格申请单成功', warningMsg: '启用失败，请检查!' },
	advanceshipmentON: { title: '启用预估价', success: '启用预估价格申请单成功', warningMsg: '操作失败，请检查!' },
	advanceshipmentOFF: { title: '启用预估价', success: '启用预估价格申请单成功', warningMsg: '操作失败，请检查!' },
	contractON: { title: '启用失败', success: '启用价格申请单成功', warningMsg: '启用失败，请检查!' },
	contractOFF: { title: '启用失败', success: '启用价格申请单成功', warningMsg: '启用失败，请检查!' },
	pricesCancel: { title: '作废失败', success: '作废价格申请单成功', warningMsg: '作废失败，请检查!' },
	advanceshipmentCancel: { title: '作废预估价', success: '作废预估价格申请单成功', warningMsg: '操作失败，请检查!' },
	contractCancel: { title: '作废失败', success: '作废价格申请单成功', warningMsg: '作废失败，请检查!' }
}

export {
	applyTabs,
	properties,
	columns,
	pricePage,
	getParamsTime,
	bntList,
	operatePermiss,
	tableScrollX,
	timeObject,
	COL_SUMMRY,
	exportUrl,
	operateMsg
}
