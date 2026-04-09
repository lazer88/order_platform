import TitleBar from "@/components/title-bar"
import { showStringByLength } from "@/utils/common"
import { Descriptions, Table } from '@shared/deps/antd'
import { useEffect } from '@shared/deps/react'
import { useLocation } from "react-router-dom"
import dayjs from '@shared/deps/dayjs'
import { isBoolean, isNumber } from "lodash"

export default ({ detailState, dict, fromType }: { detailState: any, dict: any, fromType?: string }) => {
    const { state } = useLocation()
    const isRenovationProject = ['add', 'edit', 'import', 'look', 'approve', 'lookEstimatedPrice', 'officialPrice'].includes(state?.type) && fromType?.includes('price-apply')

    const detailConf = [
        {
            list: [
                {
                    label: '总部参与方式',
                    key: 'participationMode',
                    span: isRenovationProject ? 1 : 3,
                    render: (val: any) => val.participationMode ? dict.oppty_participation_mode?.[val.participationMode] : ''
                },
                {
                    label: '是否改造项目',
                    key: 'isRenovationProject',
                    span: 2,
                    hidden: !isRenovationProject,
                    render: (val: any) => isNumber(val?.isRenovationProject) ? Number(val?.isRenovationProject) === 1 ? '是' : '否' : ''
                },
                {
                    label: '客户名称',
                    key: 'customerName',
                    render: (val: any) => showStringByLength(val.customerName ?? '', 12)
                },
                {
                    label: '商机编号',
                    key: 'opptyInfoCode',
                },
                {
                    label: '商机名称',
                    key: 'opptyInfoName',
                    render: (val: any) => showStringByLength(val.opptyInfoName ?? '', 12)
                },
                {
                    label: '项目类型',
                    key: 'projectType',
                    render: (val: any) => {
                        return val.projectType ? dict.oppty_project_type?.[val.projectType] : ''
                    }
                },
                {
                    label: '项目编号',
                    key: 'projectCode',
                },
                {
                    label: '项目名称',
                    key: 'name',
                    render: (val: any) => showStringByLength(val.name ?? '', 12)
                },
                {
                    label: '战略项目编号',
                    key: 'contractLinkProjectCode',
                },
                {
                    label: '战略执行有效期',
                    key: 'contractValidEnd',
                    span: 2,
                    render: (val: { [key: string]: string }) => <>{val.contractValidEnd ? dayjs(val.contractValidEnd).format('YYYY-MM-DD HH:mm:ss') : '--'}</>
                },
                {
                    label: '合同单位',
                    key: 'contractUnit',
                    render: (val: any) => showStringByLength(val.contractUnit ?? '', 12)
                },
                {
                    label: '业主单位',
                    key: 'ownerName',
                    render: (val: any) => showStringByLength(val.ownerName ?? '', 12)
                },
                {
                    label: '招标单位',
                    key: 'tenderingUnit',
                    render: (val: any) => showStringByLength(val.tenderingUnit ?? '', 12)
                },
                {
                    label: '执行单位',
                    key: 'executiveSubject',
                    render: (val: any) => showStringByLength(val.executiveSubject ?? '', 12)
                },
                {
                    label: '执行单位联系人',
                    key: 'executiveSubjectContactName',
                    render: (val: any) => showStringByLength(val.executiveSubjectContactName ?? '', 12)
                },
                {
                    label: '执行单位联系方式',
                    key: 'executiveSubjectContactNo',
                },
                {
                    label: '行业大类',
                    key: 'industryCategoryName',
                },
                {
                    label: '行业细分',
                    key: 'industrySegmentationName',
                },
                {
                    label: '项目用途',
                    key: 'projectUseName',
                },
                {
                    label: '对口业务科室',
                    key: 'correspondingBusinessDeptName',
                },
                {
                    label: '项目地址',
                    key: 'ownerOrgName',
                    render: (val: any) => {
                        let name: any = val.opptyProjectAddressVOS ? val.opptyProjectAddressVOS[0] : ''
                        return `${name?.provinceName ?? ''}${name?.cityName ?? ''}${name?.downtownName ?? ''}${name?.detailAdress ?? ''}`
                    },
                    span: 2
                },
                {
                    label: '建筑面积(m²)',
                    key: 'floorArea',
                },
                {
                    label: '空调面积(m²)',
                    key: 'airConditioningArea',
                    span: ['add', 'edit', 'import', 'create'].includes(state?.type) ? 2 : 1,
                },
                {
                    label: '总部签订战略客户',
                    key: 'isStrategicHeadquartersCustomer',
                    hidden: ['add', 'edit', 'import', 'create'].includes(state?.type),
                    render: (val: any) => val.isStrategicHeadquartersCustomer ? '是' : '否'
                },
                {
                    label: '是否跨区',
                    key: 'isCrossRegionType',
                    render: (val: any) => val.crossRegionType ? (val.crossRegionType == 1 || val.crossRegionType == 2) ? '是' : '否' : ''
                },
                {
                    label: '跨区类型',
                    key: 'crossRegionType',
                    render: (val: any) => val.crossRegionType == 1 ? '跨市不跨司' : val.crossRegionType == 2 ? '跨司跨市' : ''
                },
                {
                    label: '跨区结果',
                    key: 'crossRegionApproveResult',
                    render: (val: any) => { return dict?.oppty_cross_regional_approval_result?.[`${val.crossRegionApproveResult}`] ?? '' }
                },
                {
                    label: '工程合同总造价(元)',
                    key: 'engineeringContractTotalCost',
                    hidden: ['add', 'edit', 'import', 'create'].includes(state?.type)
                },
                {
                    label: '投标总价(元)',
                    key: 'bidTotalPrice',
                    hidden: ['add', 'edit', 'import', 'create'].includes(state?.type)
                },
                {
                    label: '安装费(元)',
                    key: 'installationFee',
                    hidden: ['add', 'edit', 'import', 'create'].includes(state?.type)
                },
            ]
        }
    ]
    useEffect(() => {
    })
    return (
        <>
            {
                detailConf.map((i, index: number) => {
                    const detailTitle = <div key={index}>
                        <Descriptions column={3} colon>
                            {i.list.map((e: { key: string, label: string, span?: number, render?: (detailState: any) => JSX.Element | string, hidden?: boolean }, eIndex: number) => {
                                return !e.hidden ? <Descriptions.Item
                                    key={eIndex}
                                    styles={{
                                        label: {
                                            color: '#9D9D9D',
                                            justifyContent: 'right',
                                            width: 160,
                                            fontWeight: 'bold',
                                            marginBottom: 8
                                        },
                                        
                                    }}
                                    span={e.span ? e.span : 1}
                                    label={e.label}
                                >
                                    {e.render ? e.render(detailState) || '--' : detailState[e.key] || '--'}
                                </Descriptions.Item> : null
                            })}
                        </Descriptions>
                    </div>
                    return detailTitle
                })
            }
            {
                (['approve', 'look', 'estimatedPrice', 'editEstimatedPrice', 'lookEstimatedPrice', 'officialPrice'].includes(state?.type)) && <div>
                    <TitleBar style={{ marginTop: '32px' }} label={<span style={{ fontWeight: 'bold', fontSize: '14px' }}>付款条件</span>} />
                    <Table
                        dataSource={detailState.paymentTermVOList?.map((i: any, index: number) => { return { ...i, id: index } })}
                        pagination={false}
                        rowKey={'id'}
                        columns={[
                            {
                                title: '序号',
                                dataIndex: 'id',
                                render: (text: string, record: any, index: number) => index + 1
                            },
                            {
                                title: '条款',
                                dataIndex: 'termType',
                                render: (text: string, record: any, index: number) => dict.contract_terms_type?.[text ?? '']
                            },
                            {
                                title: '比例%',
                                dataIndex: 'ratio',
                                render: (text: string, record: any, index: number) => text
                            },
                            {
                                title: '结算方式',
                                dataIndex: 'settlementMethod',
                                render: (text: string, record: any, index: number) => dict.contract_performance_clause_settlement_method?.[text ?? '']
                            }
                        ]}
                    >
                    </Table>
                </div>
            }
        </>
    )
}