import { Button, Space } from '@shared/deps/antd'
import { Schema } from '@shared/deps/form-render'
import dayjs from '@shared/deps/dayjs'
import { ColumnsType } from '@shared/deps/antd'
import DictHandler, { STRUCTURE } from '@/utils/dict.handler'
import { statusColor } from '@/views/consult/consult-order/futures/config'

export interface CateNode {
	id: number
	name: string
	level: number
	parentId: number
	disable: boolean
	children: CateNode[] | []
}
export interface State {
	loading: boolean
	total: number
	download: Partial<{
		id: number
		open: boolean
	}>
	progress: Partial<{
		open: boolean
		id: string
	}>
}
export interface DataType {
	applyDeliveryQty?: number
	code?: string
	commodityCode?: string
	commodityModel?: string
	createdTime?: string
	customerName?: string
	noRequestedShipmentQty?: string
	planEdition?: string
	planMonth?: string
	planStatusStr?: string
	plannedQty?: string
	shippedQty?: string
}
const dict = await DictHandler(`channel_commercial_area_location,consult_order_erlei_status,consult_product_type`, {
	structure: STRUCTURE.OBJECT_MAP
})
const defaultValue: Partial<{ orderTime: string[]; ofbp?: string }> = {
	orderTime: [
		`${dayjs().subtract(6, 'month').format('YYYY-MM-DD')} 00:00:00`,
		`${dayjs().endOf('day').format('YYYY-MM-DD')} 23:59:59`
	]
}
export const formInputList = (cateOptions: any) => {
	const inputList: Schema = {
		codeAllLike: {
			title: '咨询单号',
			type: 'string',
			max: 255,
			placeholder: '请输入'
		},
		itemCodeAllLike: {
			type: 'string',
			title: '咨询子单号',
			widget: 'input',
			max: 255,
			placeholder: '请输入',
			props: {
				allowClear: true
			}
		},
		selectionNumLike: {
			title: '选型编号',
			type: 'string',
			max: 255,
			placeholder: '请输入'
		},
		statusList: {
			title: '单据状态',
			type: 'array',
			widget: 'select',
			placeholder: '请选择',
			props: {
				allowClear: true,
				mode: 'multiple',
				options: dict?.map?.consult_order_erlei_status ?? []
			}
		},
		// productType: {
		// 	title: '产品类型',
		// 	type: 'array',
		// 	widget: 'select',
		// 	placeholder: '请选择',
		// 	props: {
		// 		allowClear: true,
		// 		mode: 'multiple',
		// 		options: dict?.map?.consult_product_type ?? []
		// 	}
		// },
		categoryIds: {
			title: '产品系列',
			widget: 'cascader',
			type: 'array',
			placeholder: '请选择',
			props: {
				multiple: true,
				showSearch: true,
				options: cateOptions ?? [],
				fieldNames: {
					label: 'name',
					value: 'key',
					children: 'children'
				},
				style: { width: '100%' },
				showCheckedStrategy: 'SHOW_CHILD',
				maxTagCount: 'responsive',
				displayRender: (label: string[]) => label.join('/')
			}
		},
		model: {
			type: 'string',
			title: '产品型号',
			placeholder: '请输入型号',
			// rules: CN_BOOLEAN,
			props: {
				allowClear: true,
				maxLength: 255
			}
		},
		areaLocation: {
			type: 'array',
			title: '咨询区域',
			widget: 'select',
			placeholder: '请选择',
			props: {
				allowClear: true,
				mode: 'multiple',
				options: [
					{ label: '总部', value: '总部' },
					...(dict?.map?.channel_commercial_area_location?.map(v => ({ ...v, value: v.label })) ?? [])
				]
			}
		},
		applicationTime: {
			title: '咨询时间',
			type: 'array',
			placeholder: '请选择',
			widget: 'dateRangePlus',
			defaultValue: defaultValue?.orderTime,
			props: {
				cycle: 12,
				cycleUnit: 'month'
			}
		},
		// projectNameLike: {
		// 	type: 'string',
		// 	title: '项目名称',
		// 	max: 255,
		// 	// hidden: tabs !== 'common-machine',
		// 	widget: 'input',
		// 	placeholder: '请输入项目名称',
		// 	props: {
		// 		allowClear: true
		// 	}
		// },
		// opptyProjectCodeLike: {
		// 	type: 'string',
		// 	title: '项目编号',
		// 	max: 255,
		// 	widget: 'input',
		// 	placeholder: '请输入',
		// 	props: {
		// 		allowClear: true
		// 	}
		// },
		executiveSubjectNameAllLike: {
			type: 'string',
			title: '执行单位',
			widget: 'input',
			max: 255,
			placeholder: '请输入',
			props: {
				allowClear: true
			}
		}
	}
	return inputList
}

export const getColumns = () => {
	const column: ColumnsType<any> = [
		{
			title: '序号',
			dataIndex: 'id',
			width: 80,
			fixed: 'left',
			render: (value: string, record: DataType, index: number) => <>{index + 1}</>
		},
		{
			width: 200,
			title: '咨询子单号',
			dataIndex: 'itemCode',
			render: text => (text ? text : '--')
		},
		{
			width: 180,
			title: '咨询单号',
			dataIndex: 'code',
			render: text => (text ? text : '--')
		},
		{
			width: 140,
			title: '选型编号',
			dataIndex: 'selectionNum',
			render: text => (text ? text : '--')
		},
		{
			width: 140,
			title: '咨询区域',
			dataIndex: 'area',
			render: text => (text ? text : '--')
		},
		{
			width: 140,
			title: '咨询时间',
			dataIndex: 'applicationTime',
			render: (value: string) => <div>{value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '--'}</div>
		},
		{
			width: 140,
			title: '单据状态',
			dataIndex: 'status',
			render: (text: number) =>
				text ? (
					<span style={{ color: statusColor?.[text], fontWeight: 600 }}>
						{dict?.consult_order_erlei_status?.[text]}
					</span>
				) : (
					'--'
				)
		},
		// {
		// 	width: 140,
		// 	title: '产品类型',
		// 	dataIndex: 'productType',
		// 	render: (text: string) => text ? dict?.consult_product_type?.[text] : '--'

		// },
		{
			width: 140,
			title: '产品系列',
			dataIndex: 'categoryName',
			render: text => (text ? text : '--')
		},
		{
			width: 140,
			title: '产品型号',
			dataIndex: 'model',
			render: text => (text ? text : '--')
		},
		{
			width: 140,
			title: '是否重复咨询',
			dataIndex: 'isRepeatConsult',
			render: (text: string) => (text?.toString() === '0' ? '否' : text?.toString() === '1' ? '是' : '--')
		},
		{
			width: 140,
			title: '项目机组数量',
			dataIndex: 'projectUnitQty',
			align: 'right',
			render: text => (text ? text : '--')
		},
		{
			width: 140,
			title: '机组规格数量',
			dataIndex: 'unitSpecificationQuantity',
			align: 'right',
			render: text => (text ? text : '--')
		},
		{
			width: 140,
			title: '选型评分',
			dataIndex: 'selectionRating',
			align: 'right',
			render: text => (text ? text : '--')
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
			width: 140,
			title: '创建人',
			dataIndex: 'applicationPerson',
			render: text => (text ? text : '--')
		},
		{
			title: '执行单位',
			dataIndex: 'executiveSubject',
			width: 180,
			render: (text: string) => (text ? text : '--')
		},
		{
			title: '接单时间',
			width: 180,
			dataIndex: 'takeOrderTime',
			render: (text: string) => (text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--')
		},
		{
			title: '完结时间',
			width: 180,
			dataIndex: 'finishTime',
			render: (text: string) => (text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--')
		},
		{
			title: '咨询单审批时长(小时)',
			width: 200,
			align: 'right',
			dataIndex: 'totalTimeConsuming',
			render: (text: string) => (text ? text : '--')
		}
		// {
		// 	title: '末端暖通工程师接单(小时)',
		// 	width: 200,
		// 	align: 'right',
		// 	dataIndex: 'consultApprovalTime',
		// },
		// {
		// 	title: '厂家技术工程师审核(小时)',
		// 	width: 200,
		// 	align: 'right',
		// 	dataIndex: 'consultApprovalTime',
		// },
		// {
		// 	title: '厂家技术主管答复(小时)',
		// 	width: 200,
		// 	align: 'right',
		// 	dataIndex: 'consultApprovalTime',
		// },
		// {
		// 	title: '末端暖通工程师确认(小时)',
		// 	width: 200,
		// 	align: 'right',
		// 	dataIndex: 'consultApprovalTime',
		// },
		// {
		// 	title: '暖通系统应用总监确认(小时)',
		// 	width: 210,
		// 	align: 'right',
		// 	dataIndex: 'consultApprovalTime',
		// },
		// {
		// 	title: '厂家商务报价人报价(小时)',
		// 	width: 200,
		// 	align: 'right',
		// 	dataIndex: 'consultApprovalTime',
		// },
		// {
		// 	title: '成本管理员价格接受和审核(小时)',
		// 	width: 220,
		// 	align: 'right',
		// 	dataIndex: 'consultApprovalTime',
		// },
		// {
		// 	title: '行业总监报价及审核(小时)',
		// 	width: 200,
		// 	align: 'right',
		// 	dataIndex: 'consultApprovalTime',
		// },
	]
	return column
}
