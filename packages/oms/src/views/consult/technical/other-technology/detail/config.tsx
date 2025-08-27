import { SetState } from '@shared/deps/ahooks'
import type { FCP as AFCP } from '@/components/approval'
// import { FormDatasColumns } from '@/views/order-management/order/approve/const'
import { downloadFileFromUrl, showStringByLength, toPrice } from '@/utils'
import { DownloadOutlined } from '@ant-design/icons'
import { processList } from '../../../consult-order/futures/config'
import { getCommodityCategoryTree } from '@/api/consult/technical'
import { useEffect, useState } from '@shared/deps/react'
import { getShowByValue, IOpptyPermissionKeyRes } from '../../product-selection/config'
import { FormDatasColumns } from '@/views/approval/order-info/view/approve/const'

interface PContextProps extends AFCP {
	onUpdateConfig: SetState<Partial<PContextProps>>
}
export type { PContextProps }

export const opptyColumns = (dict: Record<string, any>, isOpp: boolean,) => {
	const oppColumns: FormDatasColumns = [
		{
			value: 'oppCode',
			label: '商机编号：',
			span: 8,
			render: (text: string) => <>{showStringByLength(text, 16)}</>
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
				return <span>{value ? toPrice(value / 10000) : '/'}</span>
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
			render: (text: string) => <>{showStringByLength(text, 16)}</>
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
			render: val => (val ? processList.find(i => i.value == val)?.label : '/')
		},
		{
			value: 'engineeringDescription',
			label: '工程详细说明：',
			span: 24,

		}
	]
	return isOpp ? oppColumns : proColumns
}

export const productColumns = () => {
	return [
		{
			value: 'categoryName',
			label: '产品系列：',
			span: 12,
			render: (text: string) => <>{showStringByLength(text, 16)}</>
		},
		{
			value: 'model',
			label: '产品机型：',
			span: 12,
		},
	]
}
// const getShowByValue = (value: string) => {
// 	let arr: any = []
// 	if (value?.length > 0) {
// 		arr = JSON.parse(value)
// 	}
// 	return arr?.[0]?.fileName ? (
// 		<span style={{ backgroundColor: '#f5f4fb', padding: '2px 6px' }}>
// 			<span
// 				style={{ marginLeft: ' 6px', color: '#503fa6' }}
// 				onClick={() => arr && downloadFileFromUrl(arr?.[0].fileUrl, arr?.[0].fileName || '')}
// 			>
// 				{arr?.[0]?.fileName}
// 				<DownloadOutlined />
// 			</span>
// 		</span>
// 	) : (
// 		'/'
// 	)
// }
export const consultColumns = () => {
	return [
		{
			value: 'technologyFile',
			label: '技术文件：',
			span: 24,
			render: (value: string) => getShowByValue(value)
		},
		{
			value: 'technologyRequirement',
			label: '技术要求：',
			span: 24,
		}
	]
}
export const replySchema = (permissionKey: IOpptyPermissionKeyRes, isAllDisabled?: boolean) => {
	return {
		type: 'object',
		column: 1,
		labelWidth: 140,
		displayType: 'row',
		properties: {
			replyContent: {
				title: '答复内容',
				type: 'string',
				widget: 'textArea',
				max: 500,
				disabled: permissionKey.uneditableFieldTags.includes('replyContent') || isAllDisabled,
				hidden: permissionKey.invisibleFieldTags.includes('replyContent'),
				required: (permissionKey.uneditableFieldTags.includes('replyContent') || isAllDisabled) ? false : true,
			},
			file: {
				type: 'string',
				title: '上传附件',
				widget: 'inlineUpload',
				disabled: permissionKey.uneditableFieldTags.includes('file') || isAllDisabled,
				hidden: permissionKey.invisibleFieldTags.includes('file'),
				props: {
					isTiled: true,
					upName: '上传文件',
					multiple: true,
					maxNum: 10,
					singleMaxSize: 50,
					singleDocumentMaxSize: 50,
					accept: '.zip,.rar,.doc,.docx,.pdf,.xls,.xlsx,.csv,.ppt,.png,.jpg,.ahus,.dwg,.rvt,.rfa',
					description:
						'(支持格式：.zip .rar .doc .docx .pdf .xls .xlsx .csv .ppt .png .jpg .ahus .dwg .rvt .rfa，文件大小在10M以内)'
				},
			}
		}
	}
}

export const answerColumns = (permissionKey: IOpptyPermissionKeyRes, replyType: 1 | 2) => {
	return [
		{
			value: 'replyContent',
			label: '答复内容：',
			span: 24,
			hidden: permissionKey.invisibleFieldTags.includes('replyContent')
		},
		{
			value: 'file',
			label: '附件：',
			span: 24,
			hidden: permissionKey.invisibleFieldTags.includes('file'),
			render: (value: string) => value ? getShowByValue(value) : '--'
		},
		{
			value: 'businessInstruction',
			label: '商经部说明：',
			span: 24,
			hidden: permissionKey.invisibleFieldTags.includes('businessInstruction') || replyType === 2
		},
		{
			value: 'businessFile',
			label: '附件：',
			span: 24,
			hidden: permissionKey.invisibleFieldTags.includes('businessFile') || replyType === 2,
			render: (value: string) => value ? getShowByValue(value) : '--'
		},
		
	]
}

// 获取产品系列类目
const useCategoryOptions = (api = getCommodityCategoryTree) => {
	const [cateOptions, setCateOptions] = useState<null | any[]>(null)

	const getCateData = async () => {
		const res = await api()
		let tempData = res.data
		setCateOptions(tempData)
	}

	useEffect(() => {
		getCateData()
	}, [])

	return [cateOptions, getCateData]
}

export default useCategoryOptions