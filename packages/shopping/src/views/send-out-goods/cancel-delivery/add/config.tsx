import { Schema } from '@/components/form-render'

export const getSchema = () => {
	const schema: Schema = {
		type: 'object',
		column: 3,
		labelWidth: 130,
		displayType: 'row',
		colon: false,
		properties: {
			title: {
				widget: 'titleBar',
				span: 24,
				props: {
					label: '基本信息'
				}
			},
			createdByName: {
				readOnly: true,
				type: 'string',
				title: '创建人',
				span: 24
			},
			reason: {
				type: 'string',
				title: '原因说明',
				required: true,
				placeholder: '请输入',
				max: 500,
                span: 24,
                fieldCol: 12,
				rules: [
					{
						message: '请输入原因说明'
					}
				],
				widget: 'textArea'
			},
			file: {
				type: 'object',
				title: '附件',
				required: true,
				widget: 'inlineUpload',
				extra: '可上传相关纸质申请或者其他文件，文件格式为.pdf .doc .docx .jpg .jpeg .png',
                span: 24,
                fieldCol: 12,
				props: {
					accept: '.pdf,.doc,.docx,.jpg,.jpeg,.png',
					singleMaxSize: 50,
					allMaxSize: 50,
					maxNum: 1
				}
			},
			title2: {
				widget: 'titleBar',
				span: 24,
				props: {
					label: '商品明细'
				}
			},
			orderdeliveryPlanItemDTOList: {
				widget: 'commodityList',
				span: 24,
				type: 'array'
			}
		}
	}
	return schema
}
