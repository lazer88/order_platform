import { showStringByLength, toPrice } from "@/utils/common"
// import { FormDatasColumns } from "@/views/order-center/order/detail/components/common"
import { FormDatasColumns } from "@shared/src/views/consult-technology/product-selection/components/form-detail"
import { Schema } from '@shared/deps/form-render'
import { PROJECT_PROCESS_STATUS_MAP } from "../../consult-order/delivery/order-delivery/config"
import dayjs from '@shared/deps/dayjs'
import { getOpptyInfoById, getProjectInfoByParam } from "@/api/consult/other-consult"

export const schema = (isRejected?: boolean) => {
	return {
		type: 'object',
		column: 1,
		labelWidth: 80,
		displayType: 'row',
		properties: {
			titleBar1: {
				type: 'string',
				widget: 'titleBar',
				props: {
					label: '申请信息'
				}
			},
			content11: {
				type: 'string',
				widget: 'content',
				props: {}
			},
			opptyId: {
				type: 'string',
				widget: 'titleBar',
				props: {
					label: '商机/项目信息'
				}
			},
			opptyInfo: {
				type: 'string',
				widget: 'opptyInfo',
			},
			opptyProjectId: {
				type: 'string',
				widget: 'titleBar',
				props: {
					label: '咨询信息'
				}
			},
			consultInfo: {
				type: 'string',
				widget: 'consultInfo',
				props: {
					isRejected: isRejected
				}
			},
			isFirstOpen: {
				type: 'boolean',
				widget: 'isFirstOpenDom',
			},
			correspondingBusinessDept: {
				type: 'string',
				widget: 'isFirstOpenDom',
			},
			participationMode: {
				type: 'string',
				widget: 'isFirstOpenDom',
			}
		}
	}
}
export const baseColumns: FormDatasColumns = [
	{
		value: 'code',
		label: '咨询单号：',
		span: 8,
		render: (text: string) => <>{text ? text : '/'}</>
	},
	{
		value: 'itemCode',
		label: '咨询子单号：',
		span: 8,
		render: (text: string) => <>{text ? text : '/'}</>
	},
	{
		value: 'applicationPerson',
		label: '申请人：',
		span: 8,
	},
	{
		value: 'applicationPersonPhone',
		label: '申请人联系电话：',
		span: 8,
	},
	{
		value: 'applicationTime',
		label: '申请时间：',
		span: 6,
		render: (text: string) => dayjs(text).format('YYYY-MM-DD HH:mm:ss')
	},
]
export const chooseOppList: any = {
	nameAllLike: {
		type: 'string',
		title: '商机名称',
		max: 100,
		placeholder: '请输入商机名称',

	},
	projectCodeAllLike: {
		type: 'string',
		title: '项目编号',
		max: 100,
		placeholder: '请输入项目编号',
		props: {
			allowClear: true
		}
	}
}

export const getOppStatusColor = (status: number) => {
	const obj: { [key: number]: string } = {
		4: '#503FA6',//4 跟进中
		22: '#503FA6',//22审批中
		88: '#F03C3C',//88已丢单
		89: '#F1761C',//89已赢单 
		90: '#B0AEB9',//90已完结 
		44: '#F03C3C',//44已暂停 
		1: '#B0AEB9',//1已关闭 
		91: '#F1761C',//91已移交 
		92: '#F3B617',//92草稿 
		93: '#F1761C',//93已中标 
		23: '#FF563F',//23已驳回 
	}
	return obj[status]
}

export const chooseOppColumns = (dict: Record<string, any>) => {
	return [
		{
			title: '序号',
			dataIndex: 'id',
			width: 70,
			render: (text: string, record: any, index: number) => <div style={{ textAlign: 'center' }}>{index + 1}</div>
		},
		{
			title: '商机名称',
			dataIndex: 'opptyName',
			render: (text: string) => showStringByLength(text, 12)
		},
		{
			title: '项目编号',
			dataIndex: 'projectCode',
		},
		{
			title: '项目类型',
			dataIndex: 'projectType',
			render: (text: number) => dict?.oppty_project_type[text]
		},
		{
			title: '项目状态',
			dataIndex: 'projectStatus',
			render: (text: number) =>
				<span style={{ color: getOppStatusColor(text), fontWeight: 'bold' }}>
					{dict?.oppty_project_status[text] ?? '--'}
				</span>
		}
	]
}

export const getOpptyProjectData = async (opptyProjectId: number, setOpptyData: any) => {
	getProjectInfoByParam({ id: opptyProjectId }).then((res) => {
		setOpptyData(res.data)
	})
}
export const getOpptyData = async (opptyId: number, setOpptyData: any) => {
	getOpptyInfoById(opptyId).then((res) => {
		setOpptyData({ ...res.data, oppCode: res?.data?.code })
	})
}

export const opptyColumns = (dict: Record<string, any>, isOpp: boolean, chooseBtn?: JSX.Element) => {
	const oppColumns: FormDatasColumns = [
		{
			value: 'oppCode',
			label: '商机编号：',
			span: 8,
			render: (text: string) => <><span style={{ marginRight: 10 }}>{showStringByLength(text, 16)}</span>{chooseBtn}</>
		},
		{
			value: 'name',
			label: '商机名称：',
			span: 8,
		},
		{
			value: 'customerName',
			label: '客户名称：',
			span: 8,
		},
		{
			value: 'estimatedAmount',
			label: '预计金额（万）：',
			span: 8,
			render: (value: number) => {
				return <span>{value ? toPrice(value / 10000) : ''}</span>
			}
		},
		{
			value: 'productRangeName',
			label: '产品范围：',
			span: 16,
		},
		{
			value: 'customerDemand',
			label: '客户需求描述：',
			span: 24,
		},

	]
	const proColumns: FormDatasColumns = [

		{
			value: 'projectCode',
			label: '项目编号：',
			span: 8,
			render: (text: string) => <><span style={{ marginRight: 10 }}>{showStringByLength(text, 16)}</span>{chooseBtn}</>
		},
		{
			value: 'name',
			label: '项目名称：',
			span: 8,
		},
		{
			value: 'participationMode',
			label: '总部参与方式：',
			span: 8,
			render: (value: number) => {
				return <span>{value ? dict?.oppty_participation_mode[value] : '/'}</span>
			}
		},
		{
			value: 'projectType',
			label: '项目类型：',
			span: 8,
			render: (value: number) => {
				return <span>{value ? dict?.oppty_project_type[value] : '/'}</span>
			}
		},
		{
			value: 'contractUnit',
			label: '合同单位：',
			span: 8,
		},
		{
			value: 'executiveSubject',
			label: '执行单位：',
			span: 8,
		},
		{
			value: 'executiveSubjectContactName',
			label: '执行单位联系人：',
			span: 8,
		},
		{
			value: 'executiveSubjectContactNo',
			label: '联系人手机号：',
			span: 8,
		},
		{
			value: 'industryCategoryName',
			label: '行业大类：',
			span: 8,
		},
		{
			value: 'industrySegmentationName',
			label: '行业细分：',
			span: 8,
		},
		{
			value: 'projectUseName',
			label: '项目用途：',
			span: 8,
		},
		{
			value: 'projectProgress',
			label: '工程项目进展：',
			span: 8,
			render: (value: number) => {
				return <span>{value ? PROJECT_PROCESS_STATUS_MAP[value] : '/'}</span>
			}
		},
		{
			value: 'estimatedAmount',
			label: '预计金额（万）：',
			span: 8,
			render: (value: number) => {
				return <span>{value ? toPrice(value / 10000) : ''}</span>
			}
		},
		...(chooseBtn ? [] : [{
			value: 'engineeringDescription',
			label: '工程详细说明：',
			span: 24,
		}])
	]
	return isOpp ? oppColumns : proColumns
}
