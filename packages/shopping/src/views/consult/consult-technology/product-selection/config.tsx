import { Schema } from "@/components/form-render";
import { Descriptions } from '@shared/deps/antd';
import { ColumnsType } from '@shared/deps/antd';
import { projectProgessDict } from "../config";
import { ReactNode } from '@shared/deps/react';
import FileShow from "@/components/file-show";
import { downloadFileFromUrl, toPrice } from "@/utils/common";
import {ExclamationCircleOutlined, DownloadOutlined } from '@ant-design/icons' 
import OverLine from "@/components/overLine";

type ProjectInfo = {
    label: string | JSX.Element
    key: string
    render?: JSX.Element | ''
    
}[]

export type FormDatasColumns = {
	label: string
	value: string
	span?: number
	render?: (value: any, state: { [key: string]: any }) => ReactNode
	hidden?: boolean
	click?: Function
}[]

type Columns = {
	id: number
}

const projectInfo = (
    projectValue: any,
    dict: any,
    openMethod?: Function,
) => {
    const projectInfoRender: ProjectInfo = [
        {
            label: openMethod ? <span><span style={{ color: '#ff4d4f', marginRight: 4}}>*</span>项目编号:</span> : '项目编号:',
            key: 'projectCode',
            render: (
                projectValue?.projectCode? 
                <span>{projectValue?.projectCode}
                {
                    openMethod && <span style={{ color: '#503FA6', marginLeft: '4px' }} onClick={() => openMethod()}>选择</span>
                }
                </span> : 
                openMethod && <div style={{ color: '#503FA6' }} onClick={() => openMethod()}>请选择项目</div>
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
                <OverLine overLine={1}>
                    <span>{projectValue?.projectUseName}</span>
                </OverLine> : <span>--</span>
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
            label: '预计金额（万）',
            key: 'estimatedAmount',
            render: (
                projectValue?.estimatedAmount?
                <span>{toPrice(projectValue?.estimatedAmount / 10000)}</span> : <span>--</span>
            )
        },
        
    ]
    return (
        <Descriptions column={3} colon={false}>
                {
                    projectInfoRender.map((item, index) => {
                        return (
                            <Descriptions.Item
                                key={index}
                                styles={{
                                    label: {
                                        color: '#9D9D9D',
                                        justifyContent: 'right',
                                        width: 130,
                                        fontWeight: 'bold',
                                        marginBottom: 8,
                                    }
                                }}
                                // label={ `${item.label}:` }
                                label={item.key === 'projectCode' ? item.label : `${item.label}:`}
                            >
                                {
                                    item.render
                                }
                                {/* {
                                    item.key === 'itemNo' && openMethod?
                                    <div style={{ color: '#503FA6' }} onClick={() => openMethod()}>请选择项目</div>
                                    : item.render ?? '/'
                                } */}
                                
                            </Descriptions.Item>
                        )
                    })
                }
        </Descriptions>
    )
}

// 搜索表单
const searchSchema: Schema = {
    type: 'object',
	column: 4,
	labelWidth: 100,
	displayType: 'row',
	properties: {
        projectName: {
            title:'项目名称',
            placeholder: '请输入项目名称',
            max: 32,
            type: 'string',
        },
        projectNumber: {
            title:'项目编号',
            max: 128,
            placeholder: '请输入项目编号',
            type: 'string',
        },
        searchBtn: {
            cellSpan: '2',
            // width: '80%',
			// width: user.customerType !== 1 ? undefined : '100%',
			type: 'html',
			widget: 'searchBtnPage'
		}
    }
}

const projectSchema: Schema = {
    type: 'object',
    column: 1,
    labelWidth: 80,
    displayType: 'row',
    properties:{
        userCustomizationContent: {
            labelWidth: 120,
            title: '工程详细说明',
            type: 'string',
            widget: 'textArea',
            max: 1000,
            required: true,
            color: 'red',
            props: {
                labelColor: 'red',
                color: 'red'
            },
        },
    }
}

// 表格
const tabColumns: ColumnsType<Columns> = [
    {
        title: '序号',
        dataIndex: 'index',
        render: (_, __, i) => i +1,
        // fixed: 'left'
    },
    {
        title: '项目名称',
        dataIndex: 'projectName',
        render: (text) => {
            return text
        }
    },
    {
        title: '项目编号',
        dataIndex: 'itemNo',
        render: (text) => {
            return text
        }
    },
    {
        title: '项目类型',
        dataIndex: 'projectSize',
        render: (text) => {
            return text
        }
    },
    {
        title: '项目状态',
        dataIndex: 'projectStatus',
        render: (text) => {
            return text
        }
    },
]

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
                            item.fileName ? (
                                <span style={{ backgroundColor: '#edecf6', padding: '2px 6px', marginRight: '3px', lineHeight: '28px' }} >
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
                            ) : (
                                <span ></span>
                            )
                        }
                    </span>
                )
                
            })
            
        }
    </>
    
}

// 产品选型信息--描述组件配置
const productModelColumns = (checkEditPermission: Record<any, { check: boolean; edit?: boolean }>, dict: any) => {
	const columns: FormDatasColumns = [
		{
			value: 'productType',
			label: '产品类型：',
			span: 8,
			hidden: !checkEditPermission['productType'].check,
            render: text => text
		},
        {
			value: 'applicationModel',
			label: '申请型号：',
			hidden:  !checkEditPermission['applicationModel'].check,
			span: 8
		},
		{
			value: 'referenceModel',
			label: '参考型号：',
			span: 8,
			hidden:  !checkEditPermission['referenceModel'].check
		},
		{
			value: 'referenceModelMaterialCode',
			label: '参考型号物料编码：',
			hidden:  !checkEditPermission['referenceModelMaterialCode'].check,
			span: 8
		},
		{
			value: 'series',
			label: '产品系列：',
			hidden:  !checkEditPermission['series'].check,
			span: 8
		},
		{
			value: 'selectionReport',
			label: '选型报告/参数表：',
			hidden:  !checkEditPermission['selectionReport'].check,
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
			label: '说明：',
			hidden:  !checkEditPermission['instruction'].check,
			span: 24,
            render: text => text ? <div style={{ overflowWrap: 'break-word'}}>{text}</div> : undefined
            // render: text => {
            //     return (
            //         <div style={{ overflowWrap: 'break-word'}}>{text}</div>
            //     )
            // }
		},
	]
	return columns
}

const sjbReplyColumns = (checkEditPermission: Record<any, { check: boolean; edit?: boolean }>, dict: any) => {
	const columns: FormDatasColumns = [
        {
			value: 'replyContent',
			label: '商经部答复内容：',
			hidden:  !checkEditPermission['replyContent'].check,
			span: 24,
            render: text => text ? <div style={{ overflowWrap: 'break-word'}}>{text}</div> : undefined
            // render: text => {
            //     return (
            //         <div style={{ overflowWrap: 'break-word'}}>{text}</div>
            //     )
            // }
		},
		{
			value: 'file',
			label: '附件：',
			hidden:  !checkEditPermission['file'].check,
			span: 24,
			render: text =>
				text ? (
                    getShowByValue(text)
					// />
				) : (
					'--'
				)
		},
		
	]
	return columns
}

export interface ProjectValue {
	id: number;
	projectType: number;
	contractUnit: string;
	executiveSubject: string;
	executiveSubjectContactName: string;
	executiveSubjectContactNo: string;
	ownerName: string;
	ownerUnitContactName?: string;
	ownerUnitContactContactNo?: string;
	bidEndDate?: string;
	bidDocument?: string;
	bidDocumentName?: string;
	bidType?: string;
	industryCategoryName?: string;
	industrySegmentationName?: string;
	projectUseName?: string;
	estimatedDeliveryTime?: string;
	completionDate?: string;
	airConditioningArea?: string;
	floorArea?: string;
	successRate?: string;
	isDesignInstituteImage?: string;
	name: string;
	projectStatus?: string;
	isBid?: string;
	participationMode: number;
	designInstituteInfo?: string;
	designInstituteContactName?: string;
	designInstituteContactNo?: string;
	informationSources?: string;
	strategicContractCode?: string;
	contractId?: string;
	crossRegionType?: string;
	crossRegionApproveResult?: string;
	regionalProjectIntroduction?: string;
	directSubordinateUnit?: string;
	projectFileList?: string;
	customerName: string;
	opptyInfoCode: string;
	opptyInfoName: string;
	opptyProjectInfoCode?: string;
	correspondingBusinessDeptName?: string;
	opptyProjectAddressVOS: string[];
	tenderingUnit: string;
	tenderingUnitContactName?: string;
	tenderingUnitContactNo?: string;
	industryCategoryId?: string;
	industrySegmentationId?: string;
	projectUse?: string;
	informationSourcesContent?: string;
	contractName?: string;
	ownerUnitContactType?: string;
	tenderingUnitContactType?: string;
	designInstituteContactType?: string;
	executiveSubjectContactType: number;
	correspondingBusinessDept?: string;
	projectCode: string;
	projectProgress: number;
	executiveSubjectSource: number;
	executiveSubjectChannelOutletsId: number;
    consultId?: number
}

export type { Columns }
export { projectInfo, searchSchema, tabColumns, projectSchema, productModelColumns, getShowByValue, sjbReplyColumns }