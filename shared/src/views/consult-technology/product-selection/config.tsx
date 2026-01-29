import DictHandler, { STRUCTURE } from '@/utils/dict.handler'
import { Col, Descriptions, Popover, Radio, Row, Table } from '@shared/deps/antd'
import { Schema } from '@/components/form-render'
import { projectProgessDict } from '../config'
import { ReactNode } from '@shared/deps/react'
// import { downloadFileFromUrl } from "@/utils"
import { ExclamationCircleOutlined, DownloadOutlined } from '@ant-design/icons'
import OverLine from '@/components/overLine'
import { ColumnsType } from '@shared/deps/antd'
import { IProjectDetail, IReplyType, ISeriesTree, ITechnologyReply, ITechnologyReplyPricingDTOS } from './interface'
import { InfoCircleOutlined } from '@ant-design/icons'
import { IResponseData } from '../../login/interface'
import { checkModelForConsultOrder } from '@/api/consult/technical'
import { toPrice } from '@/utils/common'

type ProjectInfo = {
	label: string
	key: string
	render?: JSX.Element | ''
	colon?: number
}[]

export type FormDatasColumns = {
	label: string
	value: string
	span?: number
	render?: (value: any, state: { [key: string]: any }) => ReactNode
	hidden?: boolean
	click?: Function
}[]

export const dict = await DictHandler(
	'oppty_participation_mode,oppty_project_type,consult_market_conditions,consult_fixed_or_variable_frequency,consult_product_type,consult_adjustment_type,consult_order_technology_assign_orgs',
	{
		structure: STRUCTURE.OBJECT_MAP
	}
)

const fileAcceptList = [
	'.pdf',
	'.doc',
	'.docx',
	'.jpg',
	'.jpeg',
	'.png',
	'.xls',
	'.xlsx',
	'.zip',
	'.ahus',
	'.cdr',
	'.rvt',
	'.rfa',
	'.dwg'
]

export const fileAccept = fileAcceptList.join(',')
export const fileAcceptWord = fileAcceptList.join(' ')

export const downloadFileFromUrl = async (url: string, fileName?: string) => {
	const a = document.createElement('a')
	if (fileName) {
		const response = await fetch(url) // 内容转变成blob地址
		const blob = await response.blob() // 创建隐藏的可下载链接
		const objectUrl = window.URL.createObjectURL(blob)
		a.href = objectUrl
		a.download = fileName
	} else {
		a.href = url
	}
	a.click()
	a.remove()
	return true
}

const projectInfo = (projectValue: IProjectDetail) => {
	const projectInfoRender: ProjectInfo = [
		{
			label: '项目编号',
			key: 'projectCode',
			render: projectValue?.projectCode ? (
				<span>
					{projectValue?.projectCode}
					{/* {
                    openMethod && <span style={{ color: '#503FA6', marginLeft: '4px' }} onClick={() => openMethod()}>选择</span>
                } */}
				</span>
			) : (
				<span>--</span>
			)
			// openMethod && <div style={{ color: '#503FA6' }} onClick={() => openMethod()}>请选择项目</div>
		},
		{
			label: '项目名称',
			key: 'name',
			render: projectValue?.name ? <span>{projectValue?.name}</span> : <span>--</span>
		},
		{
			label: '总部参与方式',
			key: 'participationMode',
			render: projectValue?.participationMode ? (
				<span>{dict?.oppty_participation_mode?.[projectValue?.participationMode] ?? '--'}</span>
			) : (
				<span>--</span>
			)
		},
		{
			label: '项目类型',
			key: 'projectType',
			render: projectValue?.projectType ? (
				<span>{dict?.oppty_project_type?.[projectValue?.projectType] ?? '--'}</span>
			) : (
				<span>--</span>
			)
		},
		{
			label: '合同单位',
			key: 'contractUnit',
			render: projectValue?.contractUnit ? <span>{projectValue?.contractUnit}</span> : <span>--</span>
		},
		{
			label: '执行单位',
			key: 'executiveSubject',
			render: projectValue?.executiveSubject ? <span>{projectValue?.executiveSubject}</span> : <span>--</span>
		},
		{
			label: '执行单位联系人',
			key: 'executiveSubjectContactName',
			render: projectValue?.executiveSubjectContactName ? (
				<span>{projectValue?.executiveSubjectContactName}</span>
			) : (
				<span>--</span>
			)
		},
		{
			label: '联系人手机号',
			key: 'executiveSubjectContactNo',
			render: projectValue?.executiveSubjectContactNo ? (
				<span>{projectValue?.executiveSubjectContactNo}</span>
			) : (
				<span>--</span>
			)
		},
		{
			label: '行业大类',
			key: 'industryCategoryName',
			render: projectValue?.industryCategoryName ? (
				<span>{projectValue?.industryCategoryName}</span>
			) : (
				<span>--</span>
			)
		},
		{
			label: '行业细分',
			key: 'industrySegmentationName',
			render: projectValue?.industrySegmentationName ? (
				<span>{projectValue?.industrySegmentationName}</span>
			) : (
				<span>--</span>
			)
		},
		{
			label: '项目用途',
			key: 'projectUseName',
			render: projectValue?.projectUseName ? <span>{projectValue?.projectUseName}</span> : <span>--</span>
		},
		{
			label: '工程项目进展',
			key: 'projectProgress',
			render: projectValue?.projectProgress ? (
				<span>{projectProgessDict?.[projectValue?.projectProgress]}</span>
			) : (
				<span>--</span>
			)
		},
		{
			label: '预计金额（万）',
			key: 'estimatedAmount',
			colon: 3,
			render: projectValue?.estimatedAmount ? (
				<span>{projectValue?.estimatedAmount  ? toPrice(projectValue?.estimatedAmount  / 10000) : ''}</span>
			) : (
				<span>--</span>
			)
		},
		{
			label: '工程详细说明',
			key: 'engineeringDescription',
			colon: 3,
			render: projectValue?.engineeringDescription ? (
				<span>{projectValue?.engineeringDescription}</span>
			) : (
				<span>--</span>
			)
		}
	]
	return (
		// <Row>
		// 	{
		// 		projectInfoRender.map((item, index) => {
		// 			return (
		// 				<Col >
		// 					{item.label}: {item.render}
		// 				</Col>
		// 			)
		// 		})
		// 	}
		// </Row>
		<div style={{ width: '100%', padding: '0 16px' }}>
			<Descriptions column={3}>
				{projectInfoRender.map((item, index) => {
					return (
						// <div>
						// 	{item.label}
						// </div>
						<Descriptions.Item
							key={index}
							styles={{
								label: {
									color: '#9D9D9D',
									justifyContent: 'right',
									width: 160,
									fontWeight: 'bold'
								}
							}}
							span={item?.colon}
							label={`${item.label}`}
						>
							{item?.key === 'engineeringDescription' ? (
								item.render
							) : (
								<OverLine overLine={1}>{item.render}</OverLine>
							)}
						</Descriptions.Item>
					)
				})}
			</Descriptions>
		</div>
	)
}

const formLabel = (required: boolean, value: string) => {
	return (
		<span>
			{required === true ? <span style={{ color: '#ff4d4f', marginRight: '4px' }}>*</span> : <></>}
			{value}:
		</span>
	)
}

const DescripItem = (label: JSX.Element | string, children: JSX.Element) => {
	return (
		<Descriptions.Item
			styles={{
				label: {
					color: '#9D9D9D',
					justifyContent: 'right',
					width: 160,
					fontWeight: 'bold'
				}
			}}
			label={label}
			style={{ paddingBottom: '16px' }}
		>
			{children}
		</Descriptions.Item>
	)
}

const getShowByValue = (value: string) => {
	let arr: any = []
	if (value?.length > 0) {
		arr = JSON?.parse(value)
	}
	return (
		<>
			{arr?.map((item: any, index: number) => {
				return (
					<span key={index}>
						{item.fileName ? (
							<span
								style={{
									backgroundColor: '#edecf6',
									padding: '2px 6px',
									marginRight: '3px',
									lineHeight: '18px'
								}}
								key={index}
							>
								<span
									style={{ marginLeft: '6px', color: '#333', cursor: 'pointer' }}
									onClick={() => arr && downloadFileFromUrl(item?.fileUrl, item?.fileName || '')}
								>
									{/* <span style={{ marginRight: '8px' }}>{item?.fileName}</span> */}
									<span style={{ marginRight: '8px' }}>
										{item?.fileName?.lastIndexOf('.') === -1 ? (
											<span>{item?.fileName} </span>
										) : (
											<span>{item?.fileName?.slice(0, item?.fileName?.lastIndexOf('.'))}</span>
										)}
										{item?.fileName?.lastIndexOf('.') === -1 ? (
											<></>
										) : (
											<i style={{ fontStyle: 'inherit', color: '#aaa' }}>
												{item?.fileName?.slice(item?.fileName?.lastIndexOf('.'))}
											</i>
										)}
									</span>
									<DownloadOutlined />
								</span>
							</span>
						) : (
							<span key={index}></span>
						)}
					</span>
				)
			})}
		</>
	)
}

// 产品选型信息--描述组件配置
const productModelColumns = (
	checkEditPermission: Record<string, { check: boolean; edit?: boolean }>,
	replyType: IReplyType,
	replyMethodOpen?: boolean
) => {
	const columns: FormDatasColumns = [
		{
			value: 'productType',
			label: '产品类型:',
			span: 8,
			hidden: !checkEditPermission['productType'].check || replyType === 1 || !replyMethodOpen,
			render: text => (text ? dict?.consult_product_type?.[text] : '')
		},
		{
			value: 'applicationModel',
			label: '申请型号:',
			hidden: !checkEditPermission['applicationModel'].check || replyType === 1 || !replyMethodOpen,
			span: 8
		},
		{
			value: 'referenceModel',
			label: '参考型号:',
			span: 8,
			hidden: !checkEditPermission['referenceModel'].check || replyType === 1 || !replyMethodOpen
		},
		{
			value: 'referenceModelMaterialCode',
			label: '参考型号物料编码:',
			hidden: !checkEditPermission['referenceModelMaterialCode'].check || replyType === 1 || !replyMethodOpen,
			span: 8
		},
		{
			value: 'series',
			label: '产品系列:',
			hidden: !checkEditPermission['series'].check || replyType === 1 || !replyMethodOpen,
			span: 8
		},
		{
			value: 'selectionReport',
			label: '选型报告/参数表:',
			hidden: !checkEditPermission['selectionReport'].check || replyType === 1 || !replyMethodOpen,
			span: 24,
			render: text =>
				text
					? getShowByValue(text)
					: // <FileShow
					  // 	file={JSON.parse(text)?.map((v: { fileUrl: string; fileName: string }) => ({
					  // 		src: v.fileUrl,
					  // 		name: v.fileName
					  // 	}))}
					  // 	showNum={3}
					  // />
					  '--'
		},
		{
			value: 'instruction',
			label: '说明:',
			hidden: !checkEditPermission['instruction'].check || replyType === 1 || replyType === 3 || !replyMethodOpen,
			span: 24,
			render: text => {
				return <div style={{ overflowWrap: 'break-word' }}>{text}</div>
			}
		},
		{
			value: 'needTechReply',
			label: '是否需商技部回复:',
			hidden: !checkEditPermission['needTechReply'].check || replyType !== 1,
			span: 24,
			render: text => {
				return (
					<Radio.Group
						disabled
						value={text}
						options={[
							{ label: '是', value: 1 },
							{ label: '否', value: 0 }
						]}
					/>
				)
			}
		},
		{
			value: 'businessInstruction',
			label: '转给技术部内容:',
			hidden: !checkEditPermission['businessInstruction'].check || replyType === 2 || replyType === 3,
			span: 24
			// render: text => {
			// 	return (
			// 		<div style={{ overflowWrap: 'break-word' }}>{text}</div>
			// 	)
			// }
		},
		{
			value: 'businessFile',
			label: '转给技术部附件:',
			hidden: !checkEditPermission['businessFile'].check || replyType === 2 || replyType === 3,
			span: 24,
			render: text =>
				text
					? getShowByValue(text)
					: // <FileShow
					  // 	file={JSON.parse(text)?.map((v: { fileUrl: string; fileName: string }) => ({
					  // 		src: v.fileUrl,
					  // 		name: v.fileName
					  // 	}))}
					  // 	showNum={3}
					  // />
					  '--'
		}
	]
	return columns
}

// 商经部答复--描述组件配置
const sjbApplyColumns = (
	checkEditPermission: Record<string, { check: boolean; edit?: boolean }>,
	replyType: IReplyType
) => {
	const columns: FormDatasColumns = [
		{
			value: 'replyContent',
			label: replyType === 2 ? '说明：' : '商经部答复内容：',
			hidden: !checkEditPermission['replyContent'].check || replyType === 1,
			span: 24
		},
		{
			value: 'file',
			label: '附件:',
			hidden: !checkEditPermission['file'].check || replyType === 1,
			span: 24,
			render: text => (text ? getShowByValue(text) : '--')
		}
	]
	return columns
}

// 是否需要商技部答复
const isReplySchema = (
	checkEditPermission: Record<string, Record<string, { check: boolean; edit?: boolean }>>,
	type: string,
	isAllDisabled?: boolean
) => {
	const schema: Schema = {
		type: 'object',
		labelCol: 9,
		fieldCol: 24,
		column: 3,
		displayType: 'row',
		labelWidth: 140,
		properties: {
			needTechReply: {
				title: '是否需商技部回复',
				type: 'number',
				widget: 'radio',
				// default: 1,
				hidden: !checkEditPermission[type]?.needTechReply.check,
				disabled: !checkEditPermission[type]?.needTechReply.edit || isAllDisabled,
				rules: [{ required: true }],
				props: {
					options: [
						{ label: '是', value: 1 },
						{ label: '否', value: 0 }
					]
				}
			}
		}
	}
	return schema
}

export const remarkReplyText = (
	<div style={{ position: 'absolute', top: '8px', left: '250px' }}>
		需要商技部回复则产品选型信息和核价物料信息为非必填信息，商经部说明为必填信息
	</div>
)

// export const remarkText = () => {
//     return <div style={{ position: 'absolute', top: '-7px', left: '140px' }}>本内容销售公司无权限进行查看</div>
// }

export const remarkText = () => {
	return (
		<div style={{ position: 'absolute', top: '-7px', left: '140px', fontSize: '12px', color: '#9d9d9d' }}>
			可上传参数表或者技术相关资料，文件格式为{fileAcceptWord}
		</div>
	)
}

const techReplySchema = (
	checkEditPermission: Record<string, Record<string, { check: boolean; edit?: boolean }>>,
	type: string,
	isAllDisabled?: boolean,
	isOther?: boolean
) => {
	const schema: Schema = {
		type: 'object',
		labelWidth: 140,
		fieldCol: 24,
		column: 1,
		displayType: 'row',
		properties: {
			businessInstruction: {
				type: 'string',
				title: isOther ? '转给技术部内容' : '转给技术部内容',
				format: 'textarea',
				// disabled: !checkEditPermission[type]?.instruction.edit,
				disabled: !checkEditPermission[type]?.businessInstruction.edit || isAllDisabled,
				rules: checkEditPermission[type]?.businessInstruction.edit
					? [{ required: true, message: '请输入' }]
					: [],
				hidden: `{{formData.needTechReply === 0 || ${!checkEditPermission[type]?.businessInstruction.check}}}`,
				placeholder: '请输入（500字以内）',
				props: {
					maxLength: 500
				}
			},
			// remarkText: {
			// 	type: 'html',
			// 	widget: 'remarkText',
			// },
			businessFile: {
				type: 'array',
				title: '转给技术部附件',
				// disabled: !checkEditPermission[type]?.selectionReport.edit,
				disabled: !checkEditPermission[type]?.businessFile.edit || isAllDisabled,
				hidden: `{{formData.needTechReply === 0 || ${!checkEditPermission[type]?.businessFile.check}}}`,
				widget: 'inlineUpload',
				props: {
					maxNum: 10,
					singleMaxSize: 50,
					singleDocumentMaxSize: 50,
					multiple: true,
					accept: fileAccept,
					isTiled: true,
					allMaxSize: 500,
					description: `可上传参数表或者技术相关资料，文件格式为${fileAcceptWord}`
				}
			}
			// remarkText1: {
			// 	type: 'html',
			// 	widget: 'remarkText',
			// },
		}
	}
	return schema
}

/** 选型信息表单配置 */
const consultFormConfig = (
	checkEditPermission: Record<string, Record<string, { check: boolean; edit?: boolean }>>,
	type: string,
	replyType: IReplyType,
	commodityPageForConsultOrderV2: (params: object) => Promise<IResponseData<any>>,
	commodityPageForConsultOrderV3: (params: object) => Promise<IResponseData<any>>,
	isAllDisabled?: boolean
) => {
	const schema: Schema = {
		type: 'object',
		// labelCol: 9,
		labelWidth: 140,
		fieldCol: 24,
		column: 3,
		displayType: 'row',
		properties: {
			productTitleBar: {
				type: 'string',
				widget: 'TitleBar',
				props: {
					label: '产品选型信息',
					style: { marginBottom: '0px' }
				},
				span: 24
			},
			productType: {
				type: 'string',
				title: '产品类型',
				placeholder: '请选择',
				disabled: !checkEditPermission[type]?.productType.edit || isAllDisabled,
				hidden: !checkEditPermission[type]?.productType.check,
				rules: checkEditPermission[type]?.productType.edit ? [{ required: true, message: '请选择' }] : [],
				props: {
					options: dict?.map?.consult_product_type
				}
			},
			applicationModel: {
				type: 'string',
				title: '申请型号',
				disabled: !checkEditPermission[type]?.applicationModel.edit || isAllDisabled,
				hidden: !checkEditPermission[type]?.applicationModel.check,
				rules: checkEditPermission[type]?.applicationModel.edit
					? [
							{ required: true, message: '请输入' },
							{
								validator: (_: object, value) => {
									if (value?.productType === '1') {
										if (value?.showError === true) {
											throw new Error('商品未上架，请修改产品类型为衍生机或者全新开发')
										}
										return !value?.showError
									} else {
										return true
									}
								},
								message: '商品未上架，请修改产品类型为衍生机或者全新开发'
							}
					  ]
					: [],
				placeholder: '请输入',
				widget: 'ProductType',
				props: {
					commodityPageForConsultOrderV2,
					commodityPageForConsultOrderV3
				}
			},
			referenceModel: {
				type: 'string',
				title: '参考型号',
				disabled: !checkEditPermission[type]?.referenceModel.edit || isAllDisabled,
				hidden: !checkEditPermission[type]?.referenceModel.check,
				rules: checkEditPermission[type]?.referenceModel.edit ? [{ required: true, message: '请输入' }] : [],
				widget: 'ProductType',
				props: {
					mode: 1,
					commodityPageForConsultOrderV2,
					commodityPageForConsultOrderV3
				}
			},
			referenceModelMaterialCode: {
				type: 'string',
				title: '参考型号物料编码',
				disabled: !checkEditPermission[type]?.referenceModelMaterialCode.edit || isAllDisabled,
				hidden: !checkEditPermission[type]?.referenceModelMaterialCode.check,
				readOnly: '{{formData.referenceModel?.commodityId || !formData.referenceModel?.value}}',
				placeholder: '请先选择参考型号'
			},

			series: {
				type: 'string',
				title: '产品系列',
				readOnly: true,
				disabled: !checkEditPermission[type]?.series.edit || isAllDisabled,
				hidden: !checkEditPermission[type]?.series.check,
				placeholder: '请先选择申请型号'
			},
			// selectionReport
			selectionReport: {
				type: 'array',
				title: '选型报告/参数表',
				rules: checkEditPermission[type]?.selectionReport.edit ? [{ required: true, message: '请上传' }] : [],
				disabled: !checkEditPermission[type]?.selectionReport.edit || isAllDisabled,
				hidden: !checkEditPermission[type]?.selectionReport.check,
				widget: 'inlineUpload',
				props: {
					maxNum: 10,
					singleMaxSize: 50,
					singleDocumentMaxSize: 50,
					multiple: true,
					accept: fileAccept,
					allMaxSize: 500,
					isTiled: true
				},
				span: 24
			},
			instruction: {
				type: 'string',
				title: '说明',
				format: 'textarea',
				disabled: !checkEditPermission[type]?.instruction.edit || isAllDisabled,
				hidden: !checkEditPermission[type]?.instruction.check || replyType === 3,
				placeholder: '请输入',
				props: {
					maxLength: 500
				},
				span: 24
			}
		}
	}
	return schema
}

// 商经部答复销售公司添加字段
const addConsultFormConfig = (
	checkEditPermission: Record<string, Record<string, { check: boolean; edit?: boolean }>>,
	type: string,
	replyType: IReplyType,
	isAllDisabled?: boolean
) => {
	const schema: Schema = {
		type: 'object',
		// labelCol: 9,
		labelWidth: 140,
		fieldCol: 24,
		column: 3,
		displayType: 'row',
		properties: {
			// productTitleBar: {
			// 	type: 'string',
			// 	widget: 'TitleBar',
			// 	props: {
			// 		label: '商经部说明',
			// 		// style: { marginLeft: '40px' }
			// 	},
			// 	span: 24
			// },
			replyContent: {
				type: 'string',
				title: replyType === 2 ? '说明' : '商经部答复内容',
				format: 'textarea',
				rules: checkEditPermission[type]?.replyContent.edit ? [{ required: true, message: '请输入' }] : [],
				disabled: !checkEditPermission[type]?.replyContent.edit || isAllDisabled,
				hidden: !checkEditPermission[type]?.replyContent.check,
				placeholder: '请输入',
				props: {
					maxLength: 500
				},
				span: 24
			},
			file: {
				type: 'array',
				title: '附件',
				// rules: checkEditPermission[type]?.file.edit ? [{ required: true, message: '请上传' }] : [],
				disabled: !checkEditPermission[type]?.file.edit || isAllDisabled,
				hidden: !checkEditPermission[type]?.file.check,
				widget: 'inlineUpload',
				props: {
					maxNum: 10,
					singleMaxSize: 50,
					singleDocumentMaxSize: 50,
					multiple: true,
					accept: fileAccept,
					allMaxSize: 500,
					isTiled: true
				},
				span: 24
			}
		}
	}
	return schema
}

export const pricingRepliesColumns: ColumnsType<ITechnologyReplyPricingDTOS> = [
	{
		width: 70,
		title: '序号',
		dataIndex: 'index',
		render: (value, record, index) => {
			return index + 1
		}
	},
	// {
	// 	title: '物料编码',
	// 	dataIndex: 'code',
	// 	width: 160,
	// 	ellipsis: { showTitle: true },
	// 	render: value => {
	// 		return (
	// 			<Popover content={value} placement="topLeft">
	// 				{value}
	// 			</Popover>
	// 		)
	// 	}
	// },
	{
		title: '类型',
		dataIndex: 'type',
		width: 160,
		ellipsis: { showTitle: true },
		render: text => (text ? dict?.consult_adjustment_type?.[text] : '--')
	},
	{
		title: '生产用编码',
		dataIndex: 'code',
		width: 260,
		render: (text, record) => {
			return (
				<div>
					<span>{text}</span>
					{record?.warningMsg && (
						<>
							<InfoCircleOutlined style={{ color: '#F1761C', margin: '0 8px' }} />
							<span style={{ color: '#F1761C' }}>{record?.warningMsg}</span>
						</>
					)}
				</div>
			)
		}
	},
	{
		title: '型号/名称',
		dataIndex: 'modelOrName',
		width: 160,
		render: text => (text ? text : '--')
	},
	{
		title: '商品编码(顶层码)',
		dataIndex: 'commodityCode',
		width: 160,
		render: text => (text ? text : '--')
	},
	{
		title: '单位',
		dataIndex: 'unit',
		width: 160,
		render: text => (text ? text : '--')
	},
	{
		title: '数量',
		dataIndex: 'qty',
		width: 150,
		render: text => (text ? text : '--')
	}
]

/** 核价物料 */
const pricingFormConfig = (
	checkEditPermission: Record<string, Record<string, { check: boolean; edit?: boolean }>>,
	type: string
) => {
	console.log('checkEditPermission', checkEditPermission, type)

	const schema: Schema = {
		type: 'object',
		fieldCol: 20,
		column: 1,
		displayType: 'row',
		properties: {
			pricingReplies: {
				type: 'array',
				widget: 'pricingRepliesDom',
				disabled: !checkEditPermission[type].technologyReplyPricingDTOS.edit,
				rules: [{ required: true, message: '请添加物料信息' }]
			}
		}
	}
	return schema
}

// 核价物料信息
const pricingColumns = (checkEditPermission: Record<string, { check: boolean; edit?: boolean }>) => {
	// console.log(checkEditPermission, consultDetail)

	const columns: FormDatasColumns = [
		{
			value: 'pricingReplies',
			label: '',
			hidden: !checkEditPermission['technologyReplyPricingDTOS']?.check,
			span: 24,
			render: text => {
				return (
					<Table
						columns={pricingRepliesColumns}
						rowKey={(record: any) => record.key}
						dataSource={text ?? []}
						pagination={false}
					></Table>
				)
			}
		}
	]
	return columns
}

const searchTreeById = (node: ISeriesTree, id?: number | string) => {
	if (!node) return undefined // 如果节点不存在，返回undefined
	if (node.id === id) return node // 如果找到匹配的id，返回该节点
	// 否则，递归搜索子节点
	for (let i = 0; i < node?.children?.length; i++) {
		const found: any = searchTreeById(node.children[i], id)
		if (found) return found // 如果在子节点中找到，返回该节点
	}
	// 如果没有找到，返回undefined
	return undefined
}

// 答复信息数据梳理 编辑
const setReplyDataEdit = (technologyReply: ITechnologyReply, categoryName: string) => {
	let endParams = { productType: undefined, ...technologyReply }

	let referenceModelMaterialCode = endParams?.referenceModelMaterialCode?.split('/')
	if (endParams?.selectionReport) {
		endParams.selectionReport = JSON.parse(endParams.selectionReport)?.map((v: { fileUrl: string; fileName: string }) => ({
			src: v.fileUrl,
			name: v.fileName
		}))
		endParams.selectionReport?.length === 0 ? endParams.selectionReport = undefined : endParams.selectionReport
	}
	// console.log(endParams, 'endParamsendParams');

	endParams?.applicationModelCommodityId ? endParams.applicationModel = {
		commodityModel: endParams?.applicationModel,
		commodityId: endParams?.applicationModelCommodityId,
		label: endParams?.applicationModel
	} : endParams.applicationModel = endParams?.applicationModel ? {
		label: endParams?.applicationModel,
		value: endParams?.applicationModel
	} : undefined

	// console.log(endParams.applicationModel, 'modall');

	if (endParams?.productType) {
		// 参考型号为直接填写的时候，没有referenceModelCommodityId，参考型号referenceModel的label和产品系列series都要区别显示
		endParams.productType = (endParams.productType && endParams.productType !== 0) ? String(endParams.productType) : undefined
		// editTechnologyReply.series = editTechnologyReply?.referenceModelCommodityId ? editTechnologyReply.series : searchTreeById({ id: 1, children: res.data }, data?.technologyItem?.categoryId)?.name
		endParams.series = endParams?.referenceModelCommodityId ? endParams.series : categoryName
		endParams.referenceModel = {
			series: endParams?.series,
			category: endParams?.categoryId,
			commodityModel: endParams?.referenceModel,
			commodityId: endParams?.referenceModelCommodityId,
			commodityCode: referenceModelMaterialCode?.[0],
			productionCode: referenceModelMaterialCode?.[1],
			label: endParams?.referenceModelCommodityId ? `${endParams?.series ? endParams?.series + '/' : ''}${endParams?.referenceModel ? endParams?.referenceModel + '/' : ''
				}${endParams?.referenceModelMaterialCode}` : endParams?.referenceModel
		}
		endParams.referenceModelMaterialCode =
			referenceModelMaterialCode?.length > 1
				? referenceModelMaterialCode[1]
				: referenceModelMaterialCode?.[0]
	} else {
		endParams.productType = undefined
	}
	return endParams
}

// 答复信息数据梳理 查看
const setReplyDataCheck = (technologyReply: ITechnologyReply) => {
	let endParams = technologyReply
	let referenceModelMaterialCode = endParams?.referenceModelMaterialCode?.split('/')
	if (endParams !== null) {
		// technologyReply.projectType = dict?.oppty_project_type?.[technologyReply.projectType]
		endParams.referenceModelMaterialCode =
			referenceModelMaterialCode?.length > 1
				? referenceModelMaterialCode[1]
				: referenceModelMaterialCode?.[0]
	}
	return endParams
}

// 答复内容数据处理
const setReplyData = (consultRes: any, id?: number | string) => {
	console.log(consultRes, 'consultRes')
	if (!consultRes) {
		return undefined
	}
	let selectionReport = consultRes?.selectionReport ?? []
	let endParams = consultRes
	endParams = {
		applicationModel: consultRes?.applicationModel?.commodityModel || consultRes?.applicationModel?.value,
		applicationModelCommodityId: consultRes?.applicationModel?.commodityId,
		categoryId: consultRes?.referenceModel?.category,
		consultOrderDeliveryId: id,
		instruction: consultRes?.instruction,
		productType: consultRes?.productType,
		// 生产编码id
		productionCodeId: consultRes?.referenceModel?.productionCodeId,
		referenceModel: consultRes?.referenceModel?.commodityModel ? consultRes?.referenceModel?.commodityModel : consultRes?.referenceModel?.value,
		referenceModelCommodityId: consultRes?.referenceModel?.commodityId,
		referenceModelMaterialCode: consultRes?.referenceModel?.commodityCode ? (consultRes?.referenceModel?.productionCode
			? consultRes?.referenceModel?.commodityCode +
			'/' +
			consultRes?.referenceModel?.productionCode
			: consultRes?.referenceModel?.commodityCode) : consultRes?.referenceModelMaterialCode, //顶码或子码
		selectionReport: selectionReport?.length > 0 ? JSON.stringify(
			selectionReport?.map((v: { name: string; src: string }) => ({
				fileName: v.name,
				fileUrl: v.src
			}))
		) : undefined,
		series: consultRes?.series,
		technologyConsultReplyType: consultRes?.technologyConsultReplyType,
		file: consultRes?.file?.length > 0 ? JSON.stringify(
			consultRes?.file?.map((v: { name: string; src: string }) => ({
				fileName: v.name,
				fileUrl: v.src
			}))
		) : undefined,
		replyContent: consultRes?.replyContent,
		internalReplyContent: consultRes?.internalReplyContent,
		internalFile: consultRes?.internalFile?.length > 0 ? JSON.stringify(
			consultRes?.internalFile?.map((v: { name: string; src: string }) => ({
				fileName: v.name,
				fileUrl: v.src
			}))
		) : undefined,
	}
	console.log(endParams);
	
	return endParams
}

// 默认权限
const defaultPermissionData: Record<string, Record<string, { check: boolean; edit?: boolean; name?: string }>> = {
	deliveryReply: {
		//咨询答复vo，包含产品选型、交货周期和待报价
		productType: { check: true, edit: true }, //产品类型
		referenceModel: { check: true, edit: true }, //参考型号
		referenceModelMaterialCode: { check: true, edit: true }, //参考型号物料编码
		applicationModel: { check: true, edit: true }, //申请型号
		series: { check: true, edit: true }, //产品系列
		selectionReport: { check: true, edit: true }, //选型报告/参数表文件
		instruction: { check: true, edit: true }, // 说明
		deliveryCycle: { check: true, edit: true, name: 'deliveryCycle' }, // 交货周期日
		financialQuotation: { check: true, edit: true }, //财务报价
		// 商经部答复
		businessInstruction: { check: true, edit: true },   // 商经部说明
		needTechReply: { check: true, edit: true },  // 是否需要商技部说明
		businessFile: { check: true, edit: true },   // 商经部文件
		// 商经部最终答复销售公司添加字段
		replyContent: { check: true, edit: true },   // 商经部答复内容
		file: { check: true, edit: true },   // 附件
		// 答复方式
		technologyConsultReplyType: { check: true, edit: true },
		// 商经部其他科室答复
		businessInternalInstruction: { check: true, edit: true },	// 转给商经部其他科室内容
		businessInternalFile: { check: true, edit: true },	// 转给商经部其他科室附件

		internalReplyContent: { check: true, edit: true },	// 商经部其他科室答复
		internalFile: { check: true, edit: true },	// 商经部其他科室附件
	},
	technologyReplyPricingDTOS: {
		technologyReplyPricingDTOS: { check: true, edit: true }, //核价物料信息
	},
	technologyReplySjbVO: {
		technologyReplySjbVO: { check: true, edit: true }, // 商技部答复
	}
}

export interface IOpptyPermissionKeyRes {
	invisibleFieldTags: string[]
	uneditableFieldTags: string[]
}

interface ListProps {
	id: number | string
	name: string
	disabled?: boolean
	userList?: { id: number; nickname: string }[]
	children?: ListProps[]
	parentId?: number
	endchildren?: ListProps[]
}

// 查找路径的递归函数
export const findPaths = (
	node: ListProps[],
	targetIds: (number | string)[],
	path: (number | string)[] = [],
	result: (number | string)[][] = []
) => {
	node.map(item => {
		path.push(item.id)
		// 有目标节点
		if (targetIds.includes(item.id)) {
			// 用户id数组
			let userList = []
			const setHasUser = (item: ListProps) => {
				if (item.userList) {
					path.push(item.id)
					userList.push(1)
				}
				if (item?.children && item?.children.length > 0) {
					for (let i of item.children) {
						setHasUser(i)
					}
				}
			}
			setHasUser(item)
			// 有用户数组则需要展示，赋值路径，无则给空数组，用于后面的判断占位
			if (userList.length > 0) {
				result.push([...path])
			} else {
				result.push([])
			}
		} else {
			if (item.children) findPaths(item.children, targetIds, path, result)
		}
		path.pop()
	})

	return result
}

// 根据路径构建结果树
export const buildResultTree = (tree: ListProps[], paths: (number | string)[][], targetIds: (number | string)[]) => {
	// 需要将userList搞到children的ids
	const openUser: (number | string)[] = []
	// 索引对应，比目标节点小的节点不把userList丢进children
	for (let i in paths) {
		for (let j of paths[i]) {
			if (j < targetIds[i]) {
				openUser.push(j)
			}
		}
	}
	const pathSet = new Set(paths.flat())
	const build = (node: ListProps) => {
		if (!pathSet.has(node.id)) return null
		const users = node?.userList?.map((e: { id: number; nickname: string }) => ({
			id: e.id,
			name: e.nickname,
			disabled: false
		}))
		// 目标节点小的节点不把userList丢进children
		const newNode: ListProps = {
			...node,
			children: !openUser.includes(node.id) && users && users.length > 0 ? [...users] : [],
			disabled: true
		}
		for (const child of node.children || []) {
			const childResult = build(child)
			if (childResult) newNode?.children && newNode?.children.push(childResult)
		}
		return newNode
	}

	let endTree: ListProps[] = []
	tree.map(item => {
		const buidItem = build(item)
		buidItem && endTree.push(buidItem)
	})
	return endTree
}

const warningColumns: ColumnsType<ITechnologyReplyPricingDTOS> = [
	{
		title: '序号',
		dataIndex: 'id',
		align: 'center',
		render: (text: string, record: any, index: number) => {
			return index + 1
		}
	},
	{
		title: '生产用编码',
		dataIndex: 'code',
		width: 160,
		render: text => (text ? text : '--')
	},
	{
		title: '型号/名称',
		dataIndex: 'modelOrName',
		width: 160,
		render: text => (text ? text : '--')
	}
]

// 答复方式
const replyMethodSchema = (
	checkEditPermission: Record<string, Record<string, { check: boolean; edit?: boolean }>>,
	type: string,
	isAllDisabled?: boolean,
	replyType?: 1 | 2 | 3
) => {
	const schema: Schema = {
		type: 'object',
		labelCol: 9,
		fieldCol: 24,
		column: 3,
		displayType: 'row',
		properties: {
			technologyConsultReplyType: {
				type: 'array',
				widget: 'checkboxes',
				hidden: replyType !== 3 || !checkEditPermission[type]?.technologyConsultReplyType.check,
				disabled: !checkEditPermission[type]?.technologyConsultReplyType.edit || isAllDisabled,
				props: {
					options: [
						{
							label: '无需非标选型',
							value: 2
						}
					]
				},
				span: 24
			},
			technologyConsultReplyTypeSjb: {
				type: 'number',
				title: '答复方式',
				widget: 'radio',
				hidden: replyType !== 2 || !checkEditPermission[type]?.technologyConsultReplyType.check,
				disabled: !checkEditPermission[type]?.technologyConsultReplyType.edit || isAllDisabled,
				props: {
					options: [
						{
							label: '答复',
							value: 1
						},
						{
							label: '无需非标选型',
							value: 2
						},
						{
							label: '无选型方案',
							value: 3
						}
					]
				},
				labelWidth: 156,
				span: 24
			}
		}
	}
	return schema
}

const checkTechReply = (needTechReply: Number[]) => {
	const has1 = needTechReply?.includes(1);
	const has2 = needTechReply?.includes(2);
	
	if (has1 && has2) return 3;
	if (has1) return 1;
	if (has2) return 2;
	return null;
}

const changeFileValue = (str?: string) => {
	return str ? JSON.parse(str)?.map((v: { fileUrl: string; fileName: string }) => ({
		src: v.fileUrl,
		name: v.fileName
	})) : undefined
}

export {
	projectInfo,
	formLabel,
	DescripItem,
	consultFormConfig,
	searchTreeById,
	productModelColumns,
	getShowByValue,
	pricingFormConfig,
	pricingColumns,
	isReplySchema,
	techReplySchema,
	warningColumns,
	addConsultFormConfig,
	sjbApplyColumns,
	replyMethodSchema,
	setReplyDataEdit,
	setReplyDataCheck,
	defaultPermissionData,
	setReplyData,
	checkTechReply,
	changeFileValue
}
export type { ListProps }
