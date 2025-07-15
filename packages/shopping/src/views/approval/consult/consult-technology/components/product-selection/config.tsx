import DictHandler, { ObjectMapStructure } from "@/utils/dict.handler"
import { Col, Descriptions, Popover, Row, Table } from '@shared/deps/antd'
import { Schema } from '@/components/form-render'
// import { Columns, projectProgessDict } from "../config"
import { ReactNode } from '@shared/deps/react'
import FileShow from "@/components/file-show"
// import { downloadFileFromUrl } from "@/utils"
import {ExclamationCircleOutlined, DownloadOutlined } from '@ant-design/icons' 
import OverLine from "@/components/overLine"
import { ColumnsType } from '@shared/deps/antd'
import { downloadFileFromUrl } from "@/utils/common"

type ProjectInfo = {
    label: string
    key: string
    render?: JSX.Element | ''
    
}[]

type Columns = {
    processInstanceId:string
    todoTasks?: any
    consultType: number
	id: number
    statusActionList?: any
    status: number | string
}

export type FormDatasColumns = {
	label: string
	value: string
	span?: number
	render?: (value: any, state: { [key: string]: any }) => ReactNode
	hidden?: boolean
	click?: Function
}[]

export const dict = await DictHandler(
	'oppty_participation_mode,oppty_project_type,consult_market_conditions,consult_fixed_or_variable_frequency,consult_product_type,consult_adjustment_type',
	{
		structure: ObjectMapStructure
	}
)

// 工程项目进展
const projectProgessDict: Record<number | string, string> = {
    1: '土建中',
    2: '土建完成',
    3: '初步沟通',
    4: '工程方案设计',
    5: '投标文件制作',
    6: '合同签订',
    7: '订单供货',
    8: '安装调试',
    9: '财务决算',
    10: '丢单',
    11: '项目完结',
    12: '投标结果跟进',
    13: '战略项目执行中',
    14: '项目质保',
    15: '项目收尾',
    16: '暂停',
    17: '关闭',
    18: '取消'
}

const projectInfo = (
    projectValue: any,
    // dict: any,
    // openMethod?: Function,
) => {
    const projectInfoRender: ProjectInfo = [
        {
            label: '项目编号',
            key: 'projectCode',
            render: (
                projectValue?.projectCode? 
                <span>{projectValue?.projectCode}
                {/* {
                    openMethod && <span style={{ color: '#503FA6', marginLeft: '4px' }} onClick={() => openMethod()}>选择</span>
                } */}
                </span> : <span>--</span>
                // openMethod && <div style={{ color: '#503FA6' }} onClick={() => openMethod()}>请选择项目</div>
            )
        },
        {
            label: '项目名称',
            key: 'name',
            render: (
                projectValue?.name?
                <span>{projectValue?.name}</span> : <span>--</span>
            )
        },
        {
            label: '总部参与方式',
            key: 'participationMode',
            render: (
                projectValue?.participationMode? 
                <span>{dict?.oppty_participation_mode?.[projectValue?.participationMode] ?? '--'}</span> : <span>--</span>
            )
        },
        {
            label: '项目类型',
            key: 'projectType',
            render: (
                projectValue?.projectType? 
                <span>{dict?.oppty_project_type?.[projectValue?.projectType] ?? '--'}</span> : <span>--</span>
            )
        },
        {
            label: '合同单位',
            key: 'contractUnit',
            render: (
                projectValue?.contractUnit?
                <span>{projectValue?.contractUnit}</span> : <span>--</span>
            )
            
        },
        {
            label: '执行单位',
            key: 'executiveSubject',
            render: (
                projectValue?.executiveSubject?
                <span>{projectValue?.executiveSubject}</span> : <span>--</span>
            )
        },
        {
            label: '执行单位联系人',
            key: 'executiveSubjectContactName',
            render: (
                projectValue?.executiveSubjectContactName?
                <span>{projectValue?.executiveSubjectContactName}</span> : <span>--</span>
            )
        },
        {
            label: '联系人手机号',
            key: 'executiveSubjectContactNo',
            render: (
                projectValue?.executiveSubjectContactNo?
                <span>{projectValue?.executiveSubjectContactNo}</span> : <span>--</span>
            )
        },
        {
            label: '行业大类',
            key: 'industryCategoryName',
            render: (
                projectValue?.industryCategoryName?
                <span>{projectValue?.industryCategoryName}</span> : <span>--</span>
            )
        },
        {
            label: '行业细分',
            key: 'industrySegmentationName',
            render: (
                projectValue?.industrySegmentationName?
                <span>{projectValue?.industrySegmentationName}</span> : <span>--</span>
            )
        },
        {
            label: '项目用途',
            key: 'projectUseName',
            render: (
                projectValue?.projectUseName?
                <span>{projectValue?.projectUseName}</span> : <span>--</span>
            )
        },
        {
            label: '工程项目进展',
            key: 'projectProgress',
            render: (
                projectValue?.projectProgress?
                <span>{projectProgessDict?.[projectValue?.projectProgress]}</span> : <span>--</span>
            )
        },
        {
            label: '工程详细说明',
            key: 'engineeringDescription',
            render: (
                projectValue?.engineeringDescription?
                <span>{projectValue?.engineeringDescription}</span> : <span>--</span>
            )
        },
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
                {
                    projectInfoRender.map((item, index) => {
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
                                        width: 120
                                    }
                                }}
                                label={ `${item.label}` }
                            >
                                {
                                    item?.key === 'engineeringDescription' ? item.render : <OverLine overLine={1}>{item.render}</OverLine>
                                }
                            </Descriptions.Item>
                        )
                    })
                }
        </Descriptions>
		</div>
    )
}

const formLabel = (required: boolean, value: string) => {
    return (
        <span >
        {
            required === true ? <span style={{ color: '#ff4d4f', marginRight: '4px' }}>*</span> : <></>
        }
        {value}:
    </span>
    )
}

const DescripItem = (label: JSX.Element | string, children: JSX.Element) =>{
    return(
        <Descriptions.Item 
            styles={{
                label: {
                    justifyContent: 'right',
                    width: 120
                }
            }}
            label={label}
        >
            {children}
        </Descriptions.Item>
    )
}

const getShowByValue = (value: string) => {
    let arr: any = []
    if (value?.length > 0) {
        arr = JSON.parse(value)
    }
    return <>
        {
            arr?.map((item: any, index: number) => {
                return (
                    <span key={index}>
                        {
                            item.fileName ? 
                                <span style={{ backgroundColor: '#edecf6', padding: '2px 6px', marginRight: '3px' }} key={index}>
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
                                                <i style={{ fontStyle: 'inherit', color: '#aaa' }}>{item?.fileName?.slice(item?.fileName?.lastIndexOf('.'))}</i>
                                            )}
                                        </span>
                                        <DownloadOutlined />
                                    </span>
                                </span>
                            : <span key={index}></span>
                        }
                    </span>
                )
                
            })
            
        }
    </>
    
}

// 产品选型信息--描述组件配置
const productModelColumns = (checkEditPermission: Record<any, { check: boolean; edit?: boolean }>) => {
	const columns: FormDatasColumns = [
		{
			value: 'productType',
			label: '产品类型:',
			span: 8,
			hidden: !checkEditPermission['productType'].check,
			render: text => (text ? dict?.consult_product_type?.[text] : '')
		},
		{
			value: 'applicationModel',
			label: '申请型号:',
			hidden: !checkEditPermission['applicationModel'].check,
			span: 8
		},
		{
			value: 'referenceModel',
			label: '参考型号:',
			span: 8,
			hidden: !checkEditPermission['referenceModel'].check
		},
		{
			value: 'referenceModelMaterialCode',
			label: '参考型号物料编码:',
			hidden: !checkEditPermission['referenceModelMaterialCode'].check,
			span: 8
		},
		{
			value: 'series',
			label: '产品系列:',
			hidden: !checkEditPermission['series'].check,
			span: 8
		},
		{
			value: 'selectionReport',
			label: '选型报告/参数表:',
			hidden: !checkEditPermission['selectionReport'].check,
			span: 24,
			render: text =>
				text ? (
                    getShowByValue(text)
					// <FileShow
					// 	file={JSON.parse(text)?.map((v: { fileUrl: any; fileName: any }) => ({
					// 		src: v.fileUrl,
					// 		name: v.fileName
					// 	}))}
					// 	showNum={3}
					// />
				) : (
					''
				)
		},
		{
			value: 'instruction',
			label: '说明:',
			hidden: !checkEditPermission['instruction'].check,
			span: 24,
            render: text => {
                return (
                    <div style={{ overflowWrap: 'break-word'}}>{text}</div>
                )
            }
		}
	]
	return columns
}

/** 选型信息表单配置 */
const consultFormConfig = (
	checkEditPermission: Record<any, Record<any, { check: boolean; edit?: boolean }>>,
	type: string
) => {
	const schema: Schema = {
		type: 'object',
		labelCol: 9,
		fieldCol: 24,
		column: 3,
		displayType: 'row',
		properties: {
			productType: {
				type: 'string',
				title: '产品类型',
				placeholder: '请选择',
				disabled: !checkEditPermission[type]?.productType.edit,
				hidden: !checkEditPermission[type]?.productType.check,
				rules: [{ required: true, message: '请选择' }],
				props: {
					options: dict?.map?.consult_product_type
				}
			},
			applicationModel: {
				type: 'string',
				title: '申请型号',
				disabled: !checkEditPermission[type]?.applicationModel.edit,
				hidden: !checkEditPermission[type]?.applicationModel.check,
				rules: [{ required: true, message: '请输入' }],
				placeholder: '请输入',
				widget: 'ProductType'
			},
			referenceModel: {
				type: 'string',
				title: '参考型号',
				disabled: !checkEditPermission[type]?.referenceModel.edit,
				hidden: !checkEditPermission[type]?.referenceModel.check,
				rules: [{ required: true, message: '请输入' }],
				widget: 'ProductType',
				props: {
					mode: 1
				}
			},
			referenceModelMaterialCode: {
				type: 'string',
				title: '参考型号物料编码',
				disabled: !checkEditPermission[type]?.referenceModelMaterialCode.edit,
				hidden: !checkEditPermission[type]?.referenceModelMaterialCode.check,
				readOnly: '{{formData.referenceModel?.commodityId || !formData.referenceModel?.value}}',
				placeholder: '请先选择参考型号',
			},
			
			series: {
				type: 'string',
				title: '产品系列',
				readOnly: true,
				disabled: !checkEditPermission[type]?.series.edit,
				hidden: !checkEditPermission[type]?.series.check,
				placeholder: '请先选择申请型号'
			},
            // selectionReport
			selectionReport: {
				type: 'array',
				title: '选型报告/参数表',
				rules: [{ required: true, message: '请上传' }],
				disabled: !checkEditPermission[type]?.selectionReport.edit,
				hidden: !checkEditPermission[type]?.selectionReport.check,
				widget: 'inlineUpload',
				props: {
					maxNum: 10,
					singleMaxSize: 50,
					multiple: true,
					accept: '.pdf,.doc,.docx,.jpg,.jpeg,.png,.xls,.xlsx,.zip',
					isTiled: true,
					disable: !checkEditPermission[type]?.selectionReport.edit
				}
			},
			instruction: {
				type: 'string',
				title: '说明',
				format: 'textarea',
				disabled: !checkEditPermission[type]?.instruction.edit,
				hidden: !checkEditPermission[type]?.instruction.check,
				placeholder: '请输入',
				props: {
					maxLength: 500
				}
			}
		}
	}
	return schema
}

const pricingRepliesColumns: ColumnsType<Columns> = [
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
		width: 160,
        render: text => text ? text : '--'
	},
	{
		title: '型号/名称',
		dataIndex: 'modelOrName',
		width: 160,
        render: text => text ? text : '--'
	},
	{
		title: '商品编码(顶层码)',
		dataIndex: 'commodityCode',
		width: 160,
        render: text => text ? text : '--'
	},
	{
		title: '单位',
		dataIndex: 'unit',
		width: 160,
        render: text => text ? text : '--'
	},
	{
		title: '数量',
		dataIndex: 'qty',
		width: 150,
        render: text => text ? text : '--'
	},
]

/** 核价物料 */
const pricingFormConfig = (
	checkEditPermission: Record<any, Record<any, { check: boolean; edit?: boolean }>>,
	type: string,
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
const pricingColumns = (checkEditPermission: Record<any, { check: boolean; edit?: boolean }>, consultDetail: any) => {
	console.log(checkEditPermission, consultDetail)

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

const searchTreeById = (node: any, id?: number | string) => {
	// console.log(id,node);
	// console.log(id === node?.id);
	
    if (!node) return undefined; // 如果节点不存在，返回undefined
    if (node.id === id) return node; // 如果找到匹配的id，返回该节点
    // 否则，递归搜索子节点
    for (let i = 0; i < node?.children?.length; i++) {
        const found: any = searchTreeById(node.children[i], id);
        if (found) return found; // 如果在子节点中找到，返回该节点
    }
    // 如果没有找到，返回undefined
    return undefined;
}

export interface IOpptyPermissionKeyRes {
	invisibleFieldTags: string[]
	uneditableFieldTags: string[]
}

export {projectInfo, formLabel, DescripItem, consultFormConfig, searchTreeById, productModelColumns, getShowByValue, pricingFormConfig, pricingColumns}