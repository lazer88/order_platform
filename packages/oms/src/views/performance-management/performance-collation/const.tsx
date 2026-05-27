import {  Tooltip, Typography } from '@shared/deps/antd'
import { Schema } from '@shared/deps/form-render'
import { crossSystem, downloadFileFromStream, showStringByLength } from '@/utils/common'
import dayjs from '@shared/deps/dayjs'
import { ColumnsType } from '@shared/deps/antd'
import { getOrderStatusColor } from '@/views/finance/price-apply/components/const'
import { getSystemToken } from '@/api/login'
import { DownloadOutlined } from '@ant-design/icons'
import { downloadContract } from '@/api/performance-management/performance-collation'

export interface State {
	loading: boolean
	total: number
}
export interface DataType {
	id: number
	priceApplicationId: number
	contractPartyAName: string
	contractingEntityName: string
	executingEntityName: string
	applicationTime: string | number
	priceCode: string
	sceneType: string | number
	status: number
	projectCode: string
	projectName: string
	engineeringContractTotalCost: number
	bidTotalPrice: number
	contractOption: number
	contractId: string
	contractName: string
	fileVO: {
		id: number
		name: string
	}
	categoryBigList: string[]
	commodityModelList: string[]
	industryCategoryName: string
	industrySegmentationName: string
	projectAddress: string[]
	contractDownloadStatus: number
	contractDownloadTime: string | number
	contractUpdateTime: string | number
	viewStatus: number
	viewTime: string | number
	note: string
}

export const getContractDownloadStatus = (status: number) => {
	const obj: { [key: number]: string } = {
		234: '#45AF2E', //已下载
		235: '#F1761C' // 未下载
	}
	return obj[status]
}
export const getViewStatus = (status: number) => {
	const obj: { [key: number]: string } = {
		236: '#45AF2E', //已
		237: '#F1761C' // 未
	}
	return obj[status]
}

export const ShowLineUpload = (props: {
	value: { id: number; name: string; }
	tableForm: any
	id: number
	width?: number
	len?: number
}) => {
	const width = props.width ?? 220
	const len = props.len ?? 12
	const { id, name, } = props.value ?? {}
	const key: number = name?.lastIndexOf('.')
	const fileName = key > 0 ? name?.slice(0, name?.lastIndexOf('.')) : name
	const fileType = key > 0 ? name?.slice(name?.lastIndexOf('.')) : ''
	return id ? (
		<div
			style={{
				display: 'flex',
				alignItems: 'center',
				flexWrap: 'nowrap', // 强制不换行
				lineHeight: '22px',
				padding: '0px 8px',
				backgroundColor: '#f5f4fb',
				borderRadius: '3px',
				maxWidth: '100%'
			}}
		>
			<div
				style={{
					flex: 1,
					minWidth: 0, // 允许 flex 子项收缩到内容以下
					overflow: 'hidden',
					textOverflow: 'ellipsis',
					whiteSpace: 'nowrap'
				}}
			>
				<Tooltip
					style={{ maxWidth: `${width - 36}` }}
					title={name}
					color="white"
					styles={{ body: { color: '#333' } }}
				>
					<span style={{ maxWidth: `${width - 60}`, color: '#333333' }}>
						{key > 0
							? fileName.length > len
								? `...${fileName.slice(fileName.length - len)}`
								: fileName ?? ''
							: name}
					</span>
					<span style={{ color: '#aaa' }}>{fileType}</span>
				</Tooltip>
			</div>
			<div style={{ flexShrink: 0, width: '20px', marginLeft: '5px', display: 'flex', alignItems: 'center' }}>
				<DownloadOutlined
					onClick={() => {
						downloadContract({ id: props.id }).then(({ data }) => {
							downloadFileFromStream(data, name ?? '')
							props.tableForm.current?.tableInit()
						})
					}}
					title="文件下载"
				/>
			</div>
		</div>
	) : (
		<></>
	)
}

export const formInputList = (dict: Record<string, any>) => {
	const inputList: Schema = {
		applicationTime: {
			title: '价格申请时间',
			type: 'array',
			placeholder: '请选择',
			widget: 'dateRangePlus',
			props: {
				cycle: 12,
				cycleUnit: 'month'
			}
		},
		priceCodeAllLike: {
			title: '价格编号',
			type: 'string',
			max: 100,
			placeholder: '请输入价格编号'
		},
		sceneTypeList: {
			title: '场景类型',
			type: 'number',
			widget: 'multiSelect',
			placeholder: '请选择场景类型',
			props: {
				mode: 'multiple',
				maxTagCount: 'responsive',
				optionFilterProp: 'label',
				allowClear: true,
				options: dict?.map?.finance_price_application_scene_type?.filter((val: { value: string }) =>
					[2, 5].includes(+val?.value)
				)
			}
		},
		statusList: {
			title: '状态',
			type: 'number',
			widget: 'multiSelect',
			placeholder: '请选择状态',
			props: {
				mode: 'multiple',
				maxTagCount: 'responsive',
				optionFilterProp: 'label',
				allowClear: true,
				options: dict?.map?.finance_price_application_status
			}
		},
		projectCodeAllLike: {
			title: '项目编号',
			type: 'string',
			max: 100,
			placeholder: '请输入项目编号'
		},
		projectNameAllLike: {
			title: '项目名称',
			type: 'string',
			max: 100,
			placeholder: '请输入项目名称'
		},
		engineeringContractTotalCost: {
			title: '工程合同总造价（元）',
			placeholder: '请输入',
			widget: 'NumberRange',
			type: 'array',
			max: 100,
			props: {
				precision: 2,
				min: 0,
				max: 99999999.99
			}
		},
		bidTotalPrice: {
			title: '合同设备总价（元）',
			placeholder: '请输入',
			widget: 'NumberRange',
			type: 'array',
			max: 100,
			props: {
				precision: 2,
				min: 0,
				max: 99999999.99
			}
		},
		contractOptionList: {
			title: '合同信息',
			type: 'number',
			widget: 'multiSelect',
			placeholder: '请选择合同信息',
			props: {
				mode: 'multiple',
				maxTagCount: 'responsive',
				optionFilterProp: 'label',
				allowClear: true,
				options: dict?.map?.finance_price_application_contract_option
			}
		},
		categoryBigAllLike: {
			title: '产品大类',
			type: 'string',
			max: 100,
			placeholder: '请输入产品大类'
		},
		commodityModelAllLike: {
			title: '商品型号',
			type: 'string',
			max: 100,
			placeholder: '请输入商品型号'
		},
		contractDownloadStatus: {
			title: '合同信息下载情况',
			type: 'number',
			widget: 'select',
			placeholder: '请选择合同信息下载情况',
			props: {
				allowClear: true,
				options: dict?.map?.finance_performance_consolidation_contract_download_status
			}
		},
		viewStatus: {
			title: '查阅情况',
			type: 'number',
			widget: 'select',
			placeholder: '请选择查阅情况',
			props: {
				allowClear: true,
				options: dict?.map?.finance_performance_consolidation_record_view_status
			}
		},
		industryCategoryName: {
			title: '行业大类',
			type: 'string',
			max: 100,
			placeholder: '请输入行业大类'
		},
		industrySegmentationName: {
			title: '行业细分',
			type: 'string',
			max: 100,
			placeholder: '请输入行业细分'
		},
		projectAddress: {
			title: '项目地址',
			type: 'string',
			max: 100,
			placeholder: '请输入项目地址'
		}
	}
	return inputList
}

export const getColumns = (dict: Record<string, any>, tableForm: any) => {
	const column: ColumnsType<any> = [
		{
			title: '序号',
			dataIndex: 'id',
			width: 80,
			fixed: 'left',
			render: (value: string, record: DataType, index: number) => <>{index + 1}</>
		},
		{
			width: 220,
			title: '合同甲方',
			dataIndex: 'contractPartyAName',
			render: text => (text ? showStringByLength(text, 12) : '--')
		},
		{
			width: 220,
			title: '合同单位',
			dataIndex: 'contractingEntityName',
			render: text => (text ? showStringByLength(text, 12) : '--')
		},
		{
			width: 220,
			title: '执行单位',
			dataIndex: 'executingEntityName',
			render: text => (text ? showStringByLength(text, 12) : '--')
		},
		{
			width: 180,
			title: '价格申请时间',
			dataIndex: 'applicationTime',
			sorter: (a: any, b: any) => a.applicationTime - b.applicationTime,
			render: (text: string) => <>{text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--'}</>
		},
		{
			width: 180,
			title: '价格编号',
			dataIndex: 'priceCode',
			render: text => (text ? text : '--')
		},
		{
			width: 140,
			title: '场景类型',
			dataIndex: 'sceneType',
			render: value => {
				return <>{dict.finance_price_application_scene_type[value] || '--'}</>
			}
		},
		{
			width: 140,
			title: '价格状态',
			dataIndex: 'status',
			render: (text: number) => (
				<span style={{ color: getOrderStatusColor(text), fontWeight: 'bold' }}>
					{dict.finance_price_application_status[text] || '--'}
				</span>
			)
		},
		{
			width: 140,
			title: '项目编号',
			dataIndex: 'projectCode',
			render: text => (text ? text : '--')
		},
		{
			width: 220,
			title: '项目名称',
			dataIndex: 'projectName',
			render: text =>  (text ? showStringByLength(text, 12) : '--')
		},
		{
			width: 190,
			title: '工程合同总造价（元）',
			dataIndex: 'engineeringContractTotalCost',
			sorter: (a: any, b: any) => a.engineeringContractTotalCost - b.engineeringContractTotalCost,
			render: text => (text ? text : '--')

		},
		{
			width: 180,
			title: '合同设备总价（元）',
			dataIndex: 'bidTotalPrice',
			sorter: (a: any, b: any) => a.bidTotalPrice - b.bidTotalPrice,
			render: text => (text ? text : '--')
		},
		{
			width: 420,
			title: '合同信息',
			dataIndex: 'contract',
			render: (value: number, record: DataType) => (
				<div
					style={{
						display: 'flex',
						flexWrap: 'nowrap',
						alignItems: 'center',
						gap: 8
					}}
				>
					【{dict?.finance_price_application_contract_option[record?.contractOption]}】
					{record?.contractOption == 1 && (
						<>
							<span>合同名称:</span>
							<Typography.Link
								onClick={async () => {
									const systemToken = await getSystemToken(2)
									crossSystem('crm', systemToken.data, {
										path: '/contract/sign/contract-detail',
										options: {
											state: { id: record.contractId ?? 0 }
										}
									})
								}}
							>
								{showStringByLength(record.contractName, 12)}
							</Typography.Link>
						</>
					)}
					{/* 2 手动上传  3 没有合同*/}
					{[2, 3].includes(record?.contractOption) && (
						<>
							{record?.contractOption == 2 ? '合同文件:' : '无合同说明:'}
							<ShowLineUpload
								value={record.fileVO}
								tableForm={tableForm}
								id={record.id}
								len={12}
							></ShowLineUpload>
						</>
					)}
				</div>
			)
		},
		{
			width: 140,
			title: '产品大类',
			dataIndex: 'categoryBigList',
			render: value => {
				return <>{value?.length > 0 ? [...new Set(value)]?.join(',') : '--'}</>
			}
		},
		{
			width: 180,
			title: '商品型号',
			dataIndex: 'commodityModelList',
			render: value => {
				return <>{value?.length > 0 ? [...new Set(value)]?.join(',') : '--'}</>
			}
		},
		{
			width: 140,
			title: '行业大类',
			dataIndex: 'industryCategoryName',
			render: text => (text ? text : '--')
		},
		{
			width: 140,
			title: '行业细分',
			dataIndex: 'industrySegmentationName',
			render: text => (text ? text : '--')
		},
		{
			width: 220,
			title: '项目地址',
			dataIndex: 'projectAddress',
			render: value => {
				return <>{value?.length > 0 ? showStringByLength(value?.join(','), 12) : '--'}</>
			}
		},
		{
			width: 180,
			title: '合同信息下载情况',
			dataIndex: 'contractDownloadStatus',
			render: (text: number) => (
				<span style={{ color: getContractDownloadStatus(text), fontWeight: 'bold' }}>
					{dict.finance_performance_consolidation_contract_download_status[text] || '--'}
				</span>
			)
		},
		{
			width: 180,
			title: '合同信息下载时间',
			dataIndex: 'contractDownloadTime',
			sorter: (a: any, b: any) => a.contractDownloadTime - b.contractDownloadTime,
			render: (text: number) => <>{text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--'}</>
		},

		{
			width: 180,
			title: '合同更新时间',
			dataIndex: 'contractUpdateTime',
			sorter: (a: any, b: any) => a.contractUpdateTime - b.contractUpdateTime,
			render: (text: number) => <>{text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--'}</>
		},
		{
			width: 180,
			title: '查阅情况',
			dataIndex: 'viewStatus',
			render: (text: number) => (
				<span style={{ color: getViewStatus(text), fontWeight: 'bold' }}>
					{dict.finance_performance_consolidation_record_view_status[text] || '--'}
				</span>
			)
		},
		{
			width: 180,
			title: '查阅时间',
			dataIndex: 'viewTime',
			sorter: (a: any, b: any) => a.viewTime - b.viewTime,
			render: (text: number) => <>{text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--'}</>
		},
		{
			width: 220,
			title: '备注',
			dataIndex: 'note',
			render: text =>  (text ? showStringByLength(text, 12) : '--')
		}
	]
	return column
}
