import { SetState } from '@shared/deps/ahooks'
import type { FCP as AFCP } from '@/components/approval'
// import { FormDatasColumns } from '@/views/order-management/order/approve/const'
import { toPrice } from '@/utils/common'
import { DownloadOutlined } from '@ant-design/icons'
// import { processList } from '../../../consult-order/futures/config'
import { getCommodityCategoryTree } from '@/api/consult/technical'
import { useEffect, useState } from '@shared/deps/react'
import { fileAccept, fileAcceptWord, FormDatasColumns, getShowByValue, IOpptyPermissionKeyRes } from '../../product-selection/config'
import { Radio } from '@shared/deps/antd'
import { IReplyType } from '../../product-selection/interface'
// import { showStringByLength } from '@/utils/common'
// import { FormDatasColumns } from '@/views/approval/order-info/view/approve/const'

interface PContextProps extends AFCP {
	onUpdateConfig: SetState<Partial<PContextProps>>
}
export type { PContextProps }

//  工程项目进展
export const processList: { label: string; value: number }[] = [
	{ label: '土建中', value: 1 },
	{ label: '土建完成', value: 2 },
	{ label: '初步沟通', value: 3 },
	{ label: '工程方案设计', value: 4 },
	{ label: '投标文件制作', value: 5 },
	{ label: '合同签订', value: 6 },
	{ label: '订单供货', value: 7 },
	{ label: '安装调试', value: 8 },
	{ label: '财务决算', value: 9 },
	{ label: '丢单', value: 10 },
	{ label: '项目完结', value: 11 },
	{ label: '投标结果跟进', value: 12 },
	{ label: '战略项目执行中', value: 13 },
	{ label: '项目质保', value: 14 },
	{ label: '项目收尾', value: 15 },
	{ label: '暂停', value: 16 },
	{ label: '关闭', value: 17 },
	{ label: '取消', value: 18 }
]

interface ICategoryListItem {
	disable: boolean
	id: number
	level: number
	name: string
	parentId: number
	children?: ICategoryListItem[]
}

export const findLastLevel = (treeData: ICategoryListItem, id: number) => {
	const find: any = (treeData: ICategoryListItem[], id: number) => {
		for (const item of treeData) {
			if (item.id === id) {
				return item
			}
			if (item.children?.length) {
				const res = find(item.children, id)
				if (res) {
					return res
				}
			}
		}
	}
    
	return find(treeData, id)
}

export const opptyColumns = (dict: Record<string, any>, isOpp: boolean,) => {
	const oppColumns: FormDatasColumns = [
		{
			value: 'oppCode',
			label: '商机编号：',
			span: 8,
			// render: (text: string) => <>{showStringByLength(text, 16)}</>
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
			// render: (text: string) => <>{showStringByLength(text, 16)}</>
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
			value: 'estimatedAmount',
			label: '预计金额（万）：',
			span: 8,
			render: (value: number) => {
				return <span>{value ? toPrice(value / 10000) : '/'}</span>
			}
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
			label: '产品系列:',
			span: 8,
			// render: (text: string) => <>{showStringByLength(text, 16)}</>
		},
		{
			value: 'model',
			label: '产品机型:',
			span: 8,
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
			label: '技术文件:',
			span: 24,
			render: (value: string) => getShowByValue(value)
		},
		{
			value: 'technologyRequirement',
			label: '技术要求:',
			span: 24,
		}
	]
}
export const replySchema = (permissionKey: IOpptyPermissionKeyRes, replyType: IReplyType, isAllDisabled?: boolean) => {
	return {
		type: 'object',
		column: 1,
		labelWidth: 140,
		displayType: 'row',
		properties: {
			replyContent: {
				title: replyType === 2 ? '商技部答复内容' : '最终答复内容',
				type: 'string',
				widget: 'textArea',
				max: 500,
				disabled: permissionKey.uneditableFieldTags.includes('replyContent') || isAllDisabled,
				hidden: permissionKey.invisibleFieldTags.includes('replyContent'),
				required: (permissionKey.uneditableFieldTags.includes('replyContent') || isAllDisabled) ? false : true,
			},
			file: {
				type: 'string',
				title: replyType === 2 ? '商技部附件内容' : '附件',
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
					accept: fileAccept,
					allMaxSize: 500,
					description: `(支持格式：${fileAcceptWord}，文件大小在10M以内)`
				},
			}
		}
	}
}

export const answerColumns = (permissionKey: IOpptyPermissionKeyRes, replyType: IReplyType) => {
	return [
		{
			value: 'replyContent',
			label: replyType === 2 ? '商技部答复内容' : '最终答复内容',
			span: 24,
			hidden: permissionKey.invisibleFieldTags.includes('replyContent') || replyType === 1
		},
		{
			value: 'file',
			label: replyType === 2 ? '商技部附件内容' : '附件',
			span: 24,
			hidden: permissionKey.invisibleFieldTags.includes('file') || replyType === 1,
			render: (value: string) => value ? getShowByValue(value) : '--'
		},
		{
			value: 'needTechReply',
			label: '是否需商技部回复:',
			hidden: permissionKey.invisibleFieldTags.includes('needTechReply') || replyType !== 1,
			span: 24,
			render: (text: number) => {
				return (
					<Radio.Group
						disabled
						value={text}
						options={[
							{ label: '是', value: 1 },
							{ label: '否', value: 0 }
						]}
					/>
				);
			}
		},
		{
			value: 'businessInstruction',
			label: '转给技术部内容：',
			span: 24,
			hidden: permissionKey.invisibleFieldTags.includes('businessInstruction') || replyType !== 1
		},
		{
			value: 'businessFile',
			label: '转给技术部附件：',
			span: 24,
			hidden: permissionKey.invisibleFieldTags.includes('businessFile') || replyType !== 1,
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