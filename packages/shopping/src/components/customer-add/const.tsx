import { CN_RULES_BOOLEAN } from '@/const'

export const schema = (disable: boolean, showUserCustomizationFlag: boolean) => {
	return {
		type: 'object',
		column: 1,
		labelWidth: 90,
		displayType: 'row',
		properties: {
			titleBar1: {
				type: 'string',
				widget: 'titleBar',
				props: {
					label: '参考机型'
				}
			},
			content11: {
				type: 'string',
				widget: 'content',
				props: {}
			},
			titleBar2: {
				type: 'string',
				widget: 'titleBar',
				props: {
					label: '定制要求'
				}
			},
			userCustomizationFlag: {
				title: '自定义',
				type: 'number',
				widget: 'radio',
				hidden: !showUserCustomizationFlag,
				props: {
					options: [
						{ label: '是', value: 1 },
						{ label: '否', value: 0 }
					]
				},
				rules: [
					{
						required: true,
						message: '请选择自定义类型'
					}
				]
			},
			userCustomizationContent: {
				title: '详细描述',
				type: 'string',
				hidden: '{{ formData.userCustomizationFlag!=1 }}',
				widget: 'textArea',
				max: 500,
				required: true,
				rules: CN_RULES_BOOLEAN
			},
			content21: {
				type: 'string',
				widget: 'button',
				hidden: disable || '{{ formData.userCustomizationFlag!=0}}',
				props: {
					label: '新增'
				}
			},
			tableContent: {
				type: 'string',
				hidden: '{{ formData.userCustomizationFlag!=0 }}',
				widget: 'editTable',
				rules: [
					{
						required: true,
						message: '请添加非标点'
					}
				]
			},
			fileList: {
				type: 'string',
				title: disable ? '附件' : '上传附件',
				widget: disable ? 'uploadFile' : 'inlineUpload',
				props: {
					disable: disable,
					upName: '上传文件',
					multiple: true,
					style: { width: '368px', flex: 'initial' },
					maxNum: 10,
					singleMaxSize: 10,
					singleDocumentMaxSize: 10,
					accept: '.zip,.rar,.doc,.docx,.pdf,.xls,.xlsx,.csv,.ppt,.png,.jpg',
					description:
						'(支持格式：.zip .rar .doc .docx .pdf .xls .xlsx .csv .ppt .png .jpg，文件大小在10M以内)'
				},
				rules: [
					{
						required: true,
						message: '请上传附件'
					}
				]
			}
		}
	}
}
