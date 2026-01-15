import { FormDatasColumns } from '../../consult/components/form-detail'
import { PARTICIPATIONMODEMAP, projectProgessDict } from '../config'
import { DictHandler, toPrice } from '@/utils'
import { STRUCTURE } from '@/utils/dict.handler'
const dict = await DictHandler(`oppty_project_type`, {
	structure: STRUCTURE.OBJECT_MAP
})
// 申请信息
const applyDataColumns = () => {
	const columns: FormDatasColumns = [
		{
			value: 'consultCode',
			label: '咨询单号:',
			span: 8
		},
		{
			value: 'apply',
			label: '申请人:',
			span: 8
		},
		{
			value: 'applyTime',
			label: '申请时间:',
			span: 8
		}
	]
	return columns
}
// 项目信息
const getProjectColumns = () => {
	const columns: FormDatasColumns = [
		{
			value: 'projectCode',
			label: '项目编号:',
			span: 8
		},
		{
			value: 'name',
			label: '项目名称:',
			span: 8
		},
		{
			value: 'participationMode',
			label: '总部参与方式:',
			span: 8,
			render: text => (text ? PARTICIPATIONMODEMAP[text].label : '')
		},
		{
			value: 'projectType',
			label: '项目类型:',
			span: 8,
			render: text => (text ? dict?.oppty_project_type?.[text] : '')
		},
		{
			value: 'contractUnit',
			label: '合同单位:',
			span: 8
		},
		{
			value: 'executiveSubject',
			label: '执行单位:',
			span: 8
		},
		{
			value: 'executiveSubjectContactName',
			label: '执行单位联系人:',
			span: 8
		},
		{
			value: 'executiveSubjectContactNo',
			label: '联系人手机号:',
			span: 8
		},
		{
			value: 'industryCategoryName',
			label: '行业大类:',
			span: 8
		},
		{
			value: 'industrySegmentationName',
			label: '行业细分:',
			span: 8
		},
		{
			value: 'projectUseName',
			label: '项目用途:',
			span: 8
		},
		{
			value: 'projectProgress',
			label: '工程项目进展:',
			span: 8,
			render: val => (val ? projectProgessDict[val] : '--')
		},
		{
			value: 'engineeringDescription',
			label: '工程详细说明:',
			span: 24
		},
		{
			value: 'estimatedAmount',
			label: '预计金额(万):',
			span: 24,
			render: (value: number) => {
				return value ? toPrice(value / 10000) : undefined
			}
		}
	]
	return columns
}
export { getProjectColumns, applyDataColumns }
