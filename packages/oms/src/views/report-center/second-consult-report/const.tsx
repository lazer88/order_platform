import { Button, Space } from '@shared/deps/antd'
import { Schema } from '@shared/deps/form-render'
import { showStringByLength, toPrice } from '@/utils'
import dayjs from '@shared/deps/dayjs'
import { ColumnsType } from '@shared/deps/antd'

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

export const formInputList = (dict: Record<string, any>, cateOptions: any) => {
	const inputList: Schema = {
		consultCodeLike: {
			title: '咨询单号',
			type: 'string',
			max: 255,
			placeholder: '请输入咨询单号'
		},
		selectNumber: {
			title: '选型编号',
			type: 'string',
			max: 255,
			placeholder: '请输入选型编号'
		},
		statusList: {
			title: '单据状态',
			type: 'array',
			widget: 'select',
			placeholder: '请选择单据状态',
			props: {
				allowClear: true,
				mode: 'multiple',
				options: dict?.order_month_plan_status?.filter((item: { label: string }) => ['生效中', '已失效']?.includes(item.label)),
			}
		},
		productType: {
			title: '产品类型',
			type: 'array',
			widget: 'select',
			placeholder: '请选择',
			props: {
				allowClear: true,
				mode: 'multiple',
				options: []
			}
		},
		categoryIds: {
			title: '产品系列',
			widget: 'cascader',
			type: 'array',
			placeholder: '请选择',
			props: {
				multiple: true,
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
		area: {
			type: 'array',
			title: '咨询区域',
			widget: 'select',
			placeholder: '请选择',
			props: {
				allowClear: true,
				options: [
					{ label: '是', value: true },
					{ label: '否', value: false }
				]
			}
		},
		consultTime: {
			title: '咨询时间',
			type: 'array',
			placeholder: '请选择',
			widget: 'dateRange'
		},
		projectName: {
			type: 'string',
			title: '项目名称',
			max: 255,
			// hidden: tabs !== 'common-machine',
			widget: 'input',
			placeholder: '请输入项目名称',
			props: {
				allowClear: true,
			}
		},
		projectCodeAllLike: {
			type: 'string',
			title: '项目编号',
			max: 255,
			widget: 'input',
			placeholder: '请输入价格编号',
			props: {
				allowClear: true
			}
		},
		executiveSubject: {
			type: 'string',
			title: '执行单位',
			widget: 'select',
			placeholder: '请选择',
			props: {
				mode: 'multiple',
				allowClear: true
			}
		},
	}
	return inputList
}

export const getColumns = (dict: Record<string, any>) => {
	const column: ColumnsType<any> = [
		{
			title: '序号',
			dataIndex: 'id',
			width: 80,
			fixed: 'left',
			render: (value: string, record: DataType, index: number) => <>{index + 1}</>
		},
		{
			width: 140,
			title: '咨询单号',
			dataIndex: 'consultCode',
			render: text => text ? text : '--'
		},
		{
			width: 140,
			title: '选型编号',
			dataIndex: 'selectCode',
			render: text => text ? text : '--'
		},
		{
			width: 140,
			title: '咨询区域',
			dataIndex: 'area',
			render: text => text ? text : '--'
		},
		{
			width: 140,
			title: '咨询时间',
			dataIndex: 'consultTime',
			render: (value: string) => <div>{value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '--'}</div>

		},
		{
			width: 140,
			title: '单据状态',
			dataIndex: 'status',
			render: text => text ? text : '--'
		},
		{
			width: 140,
			title: '产品类型',
			dataIndex: 'productType',
			render: text => text ? text : '--'
		},
		{
			width: 140,
			title: '产品系列',
			dataIndex: 'series',
			render: text => text ? text : '--'
		},
		{
			width: 140,
			title: '产品型号',
			dataIndex: 'productModel',
			render: text => text ? text : '--'
		},
		{
			width: 140,
			title: '是否重复咨询',
			dataIndex: 'isRepeat',
		},
		{
			width: 140,
			title: '项目机组数量',
			dataIndex: 'projectUnitQty',
			align: 'right',
			render: text => text ? text : '--'
		},
		{
			width: 140,
			title: '机组规格数量',
			dataIndex: 'unitSpecificationQuantity',
			align: 'right',
			render: text => text ? text : '--'
		},
		{
			width: 140,
			title: '选型评分',
			dataIndex: 'selectionRating',
			align: 'right',
			render: text => text ? text : '--'
		},
		{
			width: 140,
			title: '行业大类',
			dataIndex: 'industryCategoryName',
			render: text => text ? text : '--'
		},
		{
			width: 140,
			title: '行业细分',
			dataIndex: 'industrySegmentationName',
			render: text => text ? text : '--'
		},
		{
			width: 140,
			title: '创建人',
			dataIndex: 'create',
			render: text => text ? text : '--'
		},
		{
			title: '执行单位',
			dataIndex: 'executiveSubject',
			width: 180,
			render: (text: string) => text ? text : '--'
		},
		{
			title: '接单时间',
			width: 120,
			dataIndex: 'acceptTime',
			render: (text: string) => text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--'
		},
		{
			title: '咨询单审批时长(小时)',
			width: 200,
			align: 'right',
			dataIndex: 'consultApprovalTime',
		},
		{
			title: '末端暖通工程师接单(小时)',
			width: 200,
			align: 'right',
			dataIndex: 'consultApprovalTime',
		},
		{
			title: '厂家技术工程师审核(小时)',
			width: 200,
			align: 'right',
			dataIndex: 'consultApprovalTime',
		},
		{
			title: '厂家技术主管答复(小时)',
			width: 200,
			align: 'right',
			dataIndex: 'consultApprovalTime',
		},
		{
			title: '末端暖通工程师确认(小时)',
			width: 200,
			align: 'right',
			dataIndex: 'consultApprovalTime',
		},
		{
			title: '暖通系统应用总监确认(小时)',
			width: 210,
			align: 'right',
			dataIndex: 'consultApprovalTime',
		},
		{
			title: '厂家商务报价人报价(小时)',
			width: 200,
			align: 'right',
			dataIndex: 'consultApprovalTime',
		},
		{
			title: '成本管理员价格接受和审核(小时)',
			width: 220,
			align: 'right',
			dataIndex: 'consultApprovalTime',
		},
		{
			title: '行业总监报价及审核(小时)',
			width: 200,
			align: 'right',
			dataIndex: 'consultApprovalTime',
		},
	]
	return column
}
