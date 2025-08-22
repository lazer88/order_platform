import { downloadFileFromUrl } from '@/utils/common'
import { IFormConfigItem, IListConfigListItem } from './interface'
import FileShow from '@/components/file-show'
import { TableColumnType } from '@shared/deps/antd'
import HistoryOrderTable from '../create/components/history-order-table'
import { DELIVERY_CREATE_FORM_LIST_NAME } from '../create/config'

const urgentLevelOptions = [
	{
		label: '正常',
		value: 1
	},
	{
		label: '紧急',
		value: 2
	},
	{
		label: '非常紧急',
		value: 3
	}
]

const templateDownLoadList = [
	{
		src: 'https://yxythpt.oss-cn-shenzhen.aliyuncs.com/2024-11-19/1e2c5098e9f7466294af9c7e45d9d8fb.组合柜模板.xlsx',
		name: '组合柜模板.xlsx'
	},
	{
		src: 'https://yxythpt.oss-cn-shenzhen.aliyuncs.com/2025-06-04/c28adfa1643d4cfd852603ccd60ba572.柜机模板.docx',
		name: '柜机模板.doc'
	}
]

const renderTemplateDownload = (
	<div>
		{templateDownLoadList.map(item => {
			return (
				<a key={item.src} onClick={() => downloadFileFromUrl(item.src, item.name)} style={{ marginRight: 10 }}>
					{`点击下载${item.name.split('.')[0]}`}
				</a>
			)
		})}
	</div>
)

/** 二类订单模板 */
export const secondaryConsultFormConfig: (dict?: any, idx?: number) => (IFormConfigItem & IListConfigListItem)[] = (
	dict,
	idx = 0
) => {
	return [
		{
			key: 'selectionChecklist',
			label: '选型自查表',
			required: true,
			span: 8,
			widget: 'file',
			rules: [
				{
					required: true,
					message: '请上传文件'
				}
			],
			props: {
				accept: '.doc,.docx,.pdf,.jpg,.els,.xlsx,.xls,.zip,.ahus,.cdr,.rvt,.rfa',
				singleMaxSize: 50,
				singleDocumentMaxSize: 50,
				maxNum: 20,
				multiple: true,
				upName: '上传文件',
				description: '文件格式为.doc .docx .pdf .jpg .els .xlsx .xls .xlsx .zip .ahus .cdr .rvt .rfa',
				extra: renderTemplateDownload
			},
			render: v => {
				return v?.selectionChecklist ? (
					<FileShow
						onClick={v => {
							downloadFileFromUrl(v?.src, v?.name || '')
						}}
						file={v.selectionChecklist.map((i: any, idx: number) => {
							return {
								id: idx + 1,
								...i
							}
						})}
						extra={renderTemplateDownload}
					/>
				) : (
					'--'
				)
			}
		},
		{
			key: 'selectionNum',
			label: '选型单号',
			span: 8,
			widget: 'input',
			required: true,
			rules: [
				{
					required: true,
					message: '请输入选型单号'
				}
			],
			formProps: {
				tooltip:
					'组空项目按软件选型编号，柜机项目命名前缀“GREE-XX”与软件选型编号相同，后面为:-0EM-2025070101(当天日期及序号)，例GREE-XXOEM-2025070101，格力-区域-OEM-日期、第几个项目'
			},
			props: {
				placeholder: '多个编号用;分隔',
				maxLength: 200
			}
		},
		{
			key: 'nonstandardPointExplain',
			label: '技术沟通记录',
			widget: 'textarea',
			spread: true,
			props: {
				placeholder: '请输入技术沟通记录',
				maxLength: 500,
				showCount: true,
				rows: 3
			},
			span: 24,
			labelStyle: {
				flex: '0 0 11%'
			}
		},
		{
			key: 'file',
			label: '其他附件',
			span: 8,
			widget: 'file',
			props: {
				accept: '.rar,.zip,.doc,.docx,.pdf,.jpg,.dwg,.dxf,.xlsx,.els,.xls,.ahus,.rvt,.rfa',
				singleMaxSize: 50,
				singleDocumentMaxSize: 50,
				maxNum: 10,
				multiple: true,
				upName: '上传文件',
				description:
					'其他相关资料可在此上传，文件格式为.rar .zip .doc .docx .pdf .jpg .dwg .dxf .xlsx .els .xls .ahus .rvt .rfa'
			},
			render: v => {
				return v?.file ? (
					<FileShow
						onClick={v => {
							downloadFileFromUrl(v?.src, v?.name || '')
						}}
						file={v.file.map((i: any, idx: number) => {
							return {
								id: idx + 1,
								...i
							}
						})}
					/>
				) : (
					'--'
				)
			}
		},
		{
			key: 'urgentLevel',
			label: '紧急程度',
			widget: 'select',
			blockSpread: true,
			span: 8,
			required: true,
			rules: [{ required: true, message: '请选择紧急程度' }],
			props: {
				options: urgentLevelOptions,
				placeholder: '请选择'
			},

			render: v => {
				return v ? urgentLevelOptions.find(i => i.value === v?.urgentLevel)?.label ?? '--' : '--'
			}
		},
		{
			key: 'isRepeatConsult',
			label: '是否重复咨询',
			widget: 'switch',
			blockSpread: true,
			span: 8,
			props: {
				checkedChildren: '是',
				unCheckedChildren: '否'
			},
			formProps: {
				valuePropName: 'checked'
			},
			render: v => {
				return v?.isRepeatConsult ? '是' : '否'
			}
		},
		{
			key: 'changeDescription',
			label: '变更说明',
			widget: 'textarea',
			required: true,
			rules: [
				({ getFieldValue }) => {
					const isRepeatConsult = getFieldValue([DELIVERY_CREATE_FORM_LIST_NAME, idx, 'isRepeatConsult'])
					return {
						validator(rule, value, callback) {
							if (!isRepeatConsult) {
								return Promise.resolve()
							}
							if (!value) {
								return Promise.reject('请输入变更说明')
							}
							return Promise.resolve()
						}
					}
				}
			],
			// blockSpread: true,
			hidden: (v: boolean) => !v,
			shouldUpdate: {
				key: 'isRepeatConsult'
			},
			spread: true,
			span: 24,
			props: {
				placeholder: '请输入变更说明',
				maxLength: 500,
				showCount: true,
				rows: 3
			},
			labelStyle: {
				flex: '0 0 11%'
			}
		},
		{
			key: 'itemHistoryConsultList',
			label: '历史咨询单咨询',
			widget: 'historyTable',
			required: true,
			rules: [
				({ getFieldValue }) => {
					const isRepeatConsult = getFieldValue([DELIVERY_CREATE_FORM_LIST_NAME, idx, 'isRepeatConsult'])
					return {
						validator(rule, value, callback) {
							if (!isRepeatConsult) {
								return Promise.resolve()
							}
							if (!value || !value?.length) {
								return Promise.reject('请选择历史咨询单咨询')
							}
							return Promise.resolve()
						}
					}
				}
			],
			// blockSpread: true,
			hidden: (v: boolean) => !v,
			shouldUpdate: {
				key: 'isRepeatConsult'
			},
			spread: true,
			span: 24,
			props: {
				dict
			},
			labelStyle: {
				flex: '0 0 11%'
			},
			wrapperCol: 21,
			render: v => {
				return <HistoryOrderTable isCheck value={v?.itemHistoryConsultList} />
			}
		}
	]
}
