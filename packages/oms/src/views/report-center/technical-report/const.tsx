import { Button, Popover, Space } from '@shared/deps/antd'
import { Schema } from '@shared/deps/form-render'
import dayjs from '@shared/deps/dayjs'
import { ColumnsType } from '@shared/deps/antd'
import DictHandler, { STRUCTURE } from '@/utils/dict.handler'
import { projectProgessDict } from '@shared/src/views/consult-technology/config'
import { toPrice } from '@/utils/common'
import { statusColor } from '@/views/consult/consult-order/futures/config'

export interface CateNode {
    id: number
    name: string
    level: number
    parentId: number
    disable: boolean
    children: CateNode[] | []
}
export interface State {
    loading: boolean
    total: number
    download: Partial<{
        id: number
        open: boolean
    }>
    progress: Partial<{
        open: boolean
        id: string
    }>
}
export interface DataType {
    applyDeliveryQty?: number
    code?: string
    commodityCode?: string
    commodityModel?: string
    applicationTime?: string
    customerName?: string
    noRequestedShipmentQty?: string
    planEdition?: string
    planMonth?: string
    planStatusStr?: string
    plannedQty?: string
    shippedQty?: string
    progressInfoList?: {progressName?: string; rejectNum?: number; time?: number}[]
}
const dict = await DictHandler(`consult_technology_type,channel_commercial_area_location,consult_technology_status,consult_product_type`, {
    structure: STRUCTURE.OBJECT_MAP
})
const defaultValue: Partial<{ orderTime: string[]; ofbp?: string }> = {
    orderTime: [
        `${dayjs().subtract(1, 'year').format('YYYY-MM-DD')} 00:00:00`,
        `${dayjs().endOf('day').format('YYYY-MM-DD')} 23:59:59`
    ]
}
export const formInputList = (cateOptions: any) => {
    const inputList: Schema = {
        codeAllLike: {
            title: '咨询单号',
            type: 'string',
            max: 255,
            placeholder: '请输入'
        },
        itemCodeAllLike: {
            title: '咨询子单号',
            type: 'string',
            max: 255,
            placeholder: '请输入'
        },
        consultType: {
            title: '咨询类型',
            type: 'number',
            placeholder: '请选择咨询类型',
            widget: 'select',
            props: {
                allowClear: true,
                options: dict?.map?.consult_technology_type ?? []
                // options: []
            }
        },
        statusList: {
            title: '单据状态',
            type: 'array',
            widget: 'select',
            placeholder: '请选择',
            props: {
                allowClear: true,
                mode: 'multiple',
                options: dict?.map?.consult_technology_status ?? []
            }
        },
        categoryIds: {
            title: '产品系列',
            widget: 'cascader',
            type: 'array',
            placeholder: '请选择',
            props: {
                multiple: true,
                options: cateOptions ?? [],
                fieldNames: {
                    label: 'name',
                    value: 'key',
                    children: 'children'
                },
                style: { width: '100%' },
                showCheckedStrategy: 'SHOW_CHILD',
                maxTagCount: 'responsive',
                showSearch: true,
                displayRender: (label: string[]) => label.join('/')
            }
        },
        model: {
            type: 'string',
            title: '产品型号',
            placeholder: '请输入型号',
            // rules: CN_BOOLEAN,
            props: {
                allowClear: true,
                maxLength: 255
            }
        },
        executiveSubjectNameAllLike: {
            type: 'string',
            title: '执行单位',
            widget: 'input',
            max: 255,
            placeholder: '请输入',
            props: {
                allowClear: true
            }
        },
        applicationTime: {
            title: '咨询时间',
            type: 'array',
            placeholder: '请选择',
            widget: 'dateRangePlus',
            defaultValue: defaultValue?.orderTime,
            props: {
                cycle: 3,
                cycleUnit: 'year'
            }
        },
        projectCodeLike: {
            type: 'string',
            title: '项目编号',
            max: 255,
            widget: 'input',
            placeholder: '请输入',
            props: {
                allowClear: true
            }
        },
        projectNameLike: {
            type: 'string',
            title: '项目名称',
            max: 255,
            // hidden: tabs !== 'common-machine',
            widget: 'input',
            placeholder: '请输入项目名称',
            props: {
                allowClear: true
            }
        },
    }
    return inputList
}

const truncateString = (str: string, maxLength = 50) => {
    if (!str) {
        return '--'
    }
    // 检查字符串长度
    if (str?.length <= maxLength) {
        return str;
    }

    // 截取指定长度并添加省略号
    return str?.substring(0, maxLength) + '...';
}

const progressInfoListValue = (str: string, progressInfoList: { progressName?: string; rejectNum?: number; time?: number }[]) => {
    const isValidValue = (value?: string | number) => {
        return value !== undefined && value !== null;
    }
    const value = progressInfoList?.filter(item => item.progressName === str)
    const { progressName, rejectNum, time } = value?.[0] || {}
    return {
        progressName: isValidValue(progressName) ? progressName : undefined,
        rejectNum: isValidValue(rejectNum) ? rejectNum : undefined,
        time: isValidValue(time) ? time : undefined,
    }
}

export const getColumns = () => {
    const column: ColumnsType<DataType> = [
        {
            title: '序号',
            dataIndex: 'id',
            width: 80,
            fixed: 'left',
            render: (value: string, record: DataType, index: number) => <>{index + 1}</>
        },
        {
            width: 200,
            title: '咨询子单号',
            dataIndex: 'itemCode',
            render: text => (text ? text : '--')
        },
        {
            width: 140,
            title: '咨询单号',
            dataIndex: 'code',
            render: text => (text ? text : '--')
        },
        {
            title: '咨询类型',
            dataIndex: 'consultType',
            width: 120,
            render: text => {
                return dict?.consult_technology_type?.[text]
            }
        },
        {
            width: 140,
            title: '咨询时间',
            dataIndex: 'applicationTime',
            render: (value: string) => <div>{value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '--'}</div>
        },
        {
            width: 140,
            title: '单据状态',
            dataIndex: 'status',
            render: (text: number) =>
                text ? (
                    <span style={{ color: statusColor?.[text], fontWeight: 600 }}>
                        {dict?.consult_technology_status?.[text]}
                    </span>
                ) : (
                    '--'
                )
        },
        {
            width: 140,
            title: '产品系列',
            dataIndex: 'categoryName',
            render: text => (text ? text : '--')
        },
        {
            width: 140,
            title: '产品型号',
            dataIndex: 'model',
            render: text => (text ? text : '--')
        },
        {
            title: '项目编号',
            dataIndex: 'projectCode',
            width: 200,
            ellipsis: true,
            render: value => {
                return (
                    <Popover content={value} placement="topLeft">
                        {value ? value : '/'}
                    </Popover>
                )
            }
        },
        {
            title: '项目名称',
            dataIndex: 'projectName',
            width: 200,
            ellipsis: true,
            render: value => {
                return (
                    <Popover content={value} placement="topLeft">
                        {value ? value : '/'}
                    </Popover>
                )
            }
        },
        {
            title: '工程项目进展',
            dataIndex: 'projectProgressName',
            width: 200,
            render: text => (text ? text : '--')
        },
        {
			title: '项目金额（万）',
			width: 140,
			dataIndex: 'estimatedAmount',
			ellipsis: {
				showTitle: false
			},
			render: (val: number) => {
                const value = toPrice(val / 10000, 2)
				return (
					<Popover content={value} placement="topLeft">
						{value}
					</Popover>
				)
			}
		},
        {
            width: 140,
            title: '行业大类',
            dataIndex: 'industryCategoryName',
            render: text => (text ? text : '--')
        },
        {
            width: 140,
            title: '行业细分',
            dataIndex: 'industrySegmentationName',
            render: text => (text ? text : '--')
        },
        {
            width: 140,
            title: '咨询内容',
            dataIndex: 'consultContent',
            render: text => {
                return <Popover content={text ? <div style={{ maxWidth: '400px' }}>{text}</div> : undefined} >
                    {truncateString(text)}
                </Popover>
            }
        },
        {
            width: 140,
            title: '商经部最终答复内容',
            dataIndex: 'finalReplyContent',
            render: text => {
                return <Popover content={text ? <div style={{ maxWidth: '400px' }}>{text}</div> : undefined} >
                    {truncateString(text)}
                </Popover>
            }
        },
        {
            width: 140,
            title: '创建人',
            dataIndex: 'createdByName',
            render: text => (text ? text : '--')
        },
        {
            title: '执行单位',
            dataIndex: 'executiveSubject',
            width: 180,
            render: (text: string) => (text ? text : '--')
        },
        {
            title: '销司领导审批时长（小时）',
            dataIndex: 'price_approval_96',
            width: 180,
            render: (_: string, render) => {
                const value = progressInfoListValue('销司领导审批', render?.progressInfoList || [])
                const { progressName, rejectNum, time } = value || {}
                return (time === void 0 ? '--' : time)
            }
        },
        {
            title: '接单时间',
            width: 180,
            dataIndex: 'takeOrderTime',
            render: (text: string) => (text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--')
        },
        {
            title: '完结时间',
            width: 180,
            dataIndex: 'finishTime',
            render: (text: string) => (text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--')
        },
        {
            title: '咨询单审批时长(小时)',
            width: 200,
            align: 'right',
            dataIndex: 'totalTimeConsuming',
            render: (text: string) => (text ? text : '--')
        },
        {
            title: '商经部答复时长(小时)',
            width: 200,
            align: 'right',
            dataIndex: 'price_approval_91',
            render: (_: string, render) => {
                const value = progressInfoListValue('商经部技术人员答复', render?.progressInfoList || [])
                const { progressName, rejectNum, time } = value || {}
                return (time === void 0 ? '--' : time)
            }
        },
        {
            title: '商经部答复驳回次数',
            width: 200,
            align: 'right',
            dataIndex: 'reject_num_91',
            render: (_: string, render) => {
                const value = progressInfoListValue('商经部技术人员答复', render?.progressInfoList || [])
                const { progressName, rejectNum, time } = value || {}
                return (rejectNum === void 0 ? '--' : rejectNum)
            }
        },
        {
            title: '商技部技术人员答复时长(小时)',
            width: 200,
            align: 'right',
            dataIndex: 'price_approval_92',
            render: (_: string, render) => {
                const value = progressInfoListValue('商技部技术人员答复', render?.progressInfoList || [])
                const { progressName, rejectNum, time } = value || {}
                return (time === void 0 ? '--' : time)
            }
        },
        {
            title: '商技部技术人员答复驳回次数',
            width: 200,
            align: 'right',
            dataIndex: 'reject_num_92',
            render: (_: string, render) => {
                const value = progressInfoListValue('商技部技术人员答复', render?.progressInfoList || [])
                const { progressName, rejectNum, time } = value || {}
                return (rejectNum === void 0 ? '--' : rejectNum)
            }
        },
        {
            title: '商经部技术人员核对时长(小时)',
            width: 200,
            align: 'right',
            dataIndex: 'price_approval_94',
            render: (_: string, render) => {
                const value = progressInfoListValue('商经部技术人员核对', render?.progressInfoList || [])
                const { progressName, rejectNum, time } = value || {}
                return (time === void 0 ? '--' : time)
            }
        },
        {
            title: '商经部技术人员核对驳回次数',
            width: 200,
            align: 'right',
            dataIndex: 'reject_num_94',
            render: (_: string, render) => {
                const value = progressInfoListValue('商经部技术人员核对', render?.progressInfoList || [])
                const { progressName, rejectNum, time } = value || {}
                return (rejectNum === void 0 ? '--' : rejectNum)
            }
        },
        {
            title: '商经部技术主管审批时长(小时)',
            width: 200,
            align: 'right',
            dataIndex: 'price_approval_95',
            render: (_: string, render) => {
                const value = progressInfoListValue('商经部技术主管审批', render?.progressInfoList || [])
                const { progressName, rejectNum, time } = value || {}
                return (time === void 0 ? '--' : time)
            }
        },
        {
            title: '商经部技术主管审批驳回次数',
            width: 200,
            align: 'right',
            dataIndex: 'reject_num_95',
            render: (_: string, render) => {
                const value = progressInfoListValue('商经部技术主管审批', render?.progressInfoList || [])
                const { progressName, rejectNum, time } = value || {}
                return (rejectNum === void 0 ? '--' : rejectNum)
            }
        },
    ]
    return column
}
