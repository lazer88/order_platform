import useLocation from '@/hooks/use-location'
import FormRender, { FormInstance } from "@/components/form-render"
import { useEffect, useMemo, useRef, useState } from "@shared/deps/react"
import { Button, Flex, Input, Space, Table, Typography } from "@shared/deps/antd"
import ReactBus from '@/utils/react-bus'
import { radioHasReset } from '@shared/src/views/pre-apply/config'
import { useSelector } from "react-redux"
import { StoreState } from "@/store";
import ChooseModal from "@/components/choose-modal"
import { getDictDetails, ObjectMapStructure } from "@/utils/dict.handler"
import dayjs from "dayjs"
import { message } from "antd/lib"
import { optionView } from "@shared/src/views/consult-hvac/config"
import { chooseOpptyList } from "@/views/consult/consult-price/common/create/config"
import { getContractInfoByProjectId, getDeptOrgTree, getProjectInfoByParam, getSubordinateOutletsList, pageLeadingList } from "@/api/finance/price-apply"
import ChooseModalAdapter from "@/components/choose-modal-adapter"
import { createPreApply, getCustomerList, getPreApplySummary, getPreApplyDetail, getPreApplyCommodityList, updatePreApply, getPreApplyRegionScope, getModificationHistory, getAssociatedProjects, getPreApplyProjectInfo } from "@/api/finance/pre-apply"
import commodityList from "./components/commodity-list"
import { opptyListColumns, schema } from "../config"
import { isImage } from "@/utils/common"
import modules from './index.module.scss'
import useConfirmModal from "@/hooks/use-confirm-modal"
import { getStatusColor } from "../view/config"
import { getFileData } from "../../price-apply/add/const"

import termSelect from "./components/term-select"
import { useMemoizedFn } from "@shared/deps/ahooks"
import warningIcon from '@/assets/images/icons/warning.png'
import { showStringByLength } from "@shared/src/utils/common"
import { BriefInfoType } from "../view/interface"
const dict = await getDictDetails(
    `oppty_project_type,oppty_project_status,consult_order_delivery_status,oppty_project_status,oppty_participation_mode,consult_product_type,finance_forecast_quotation_status`,
    false,
    ObjectMapStructure
)
type State = {
    code?: string //预报单号
    projectId?: number
    contractId?: number
    customerName?: string
    projectName?: string
    createdByName?: string
    receiverCompanyName?: string
    applicantName?: string
    outletsList?: string[]
    productLineValue?: number
}
export default ({ id, status, type = 'create' }: { id: number; status: number, type: string;}) => {
    const { user } = useSelector((store: StoreState) => store.counter)
    const { state: History } = useLocation()
    const formRef = useRef<FormInstance>(null)
    const [state, setState] = useState<State>({
    })
    const [modal, ModalDOM] = useConfirmModal()
    const [showModal, setShowModal] = useState<boolean>(false)
    const [submitLoading, setSubmitLoading] = useState(false)
    const [disabledSubmit, setDisabledSubmit] = useState(id?false:true)
    
    const getDetail = () => new Promise(async (resolve, reject) => {
        if (id) {
            const res = await getPreApplySummary({ forecastQuotationId: id })
            const resp = await getPreApplyDetail({ forecastQuotationId: id })
            let projectRes: any = {}
            if (res.data.sceneType == 1) {
                projectRes = await getPreApplyProjectInfo({ forecastQuotationId: id })
            } else {
                projectRes = await getPreApplyRegionScope({ forecastQuotationId: id })
            }
            const commodityListRes = await getPreApplyCommodityList({ forecastQuotationId: id })
            getContractList(res.data.projectId)
            const recordData = await getModificationHistory({forecastQuotationId: id})
            setState({
                applicantName: resp.data.applicantName,
                createdByName:  resp.data.createdByName,
                receiverCompanyName: resp.data.receiverCompanyName,
                code: res.data.code,
                contractId: res.data.contractId,
                customerName: projectRes.data.customerName,
            })
            formRef.current?.setSchema({
                'priceList': {
                    props: {
                        projectId: res.data.projectId,
                        contractId: res.data.contractId,
                        productLineValue: resp.data.productLineValue,
                        hasExecutorUnitPrice: res.data.showFlagB,
                        status: status,
                        recordData: recordData.data
                    }
                },
                ...res.data.sceneType == 1 ? {
                    'correspondingBusinessDeptId': {
                        props: {
                            treeData: [{
                                name: projectRes.data.correspondingBusinessDeptName,
                                id: projectRes.data.correspondingBusinessDept
                            }]
                        }
                    }
                }: {}
            })
            resolve({
                ...res.data,
                ...resp.data,
                ...res.data.sceneType == 1 ? {
                    projectInfo: {
                        ...res.data,
                        ...resp.data,
                        ...projectRes.data,
                        installationFee:projectRes.data.installationFee? parseFloat(projectRes.data.installationFee) : undefined,
                        engineeringContractTotalCost:projectRes.data.engineeringContractTotalCost? parseFloat(projectRes.data.engineeringContractTotalCost): undefined,
                        bidTotalPrice: projectRes.data.bidTotalPrice? parseFloat(projectRes.data.bidTotalPrice): undefined,
                        isStrategicHeadquartersCustomer: !!projectRes.data.isStrategicHeadquartersCustomer ? 1 : 0,
                        paymentTermList: projectRes.data.paymentTermVOList
                    }
                } : { channelIdList: projectRes.data?.map((i: any) => ({ ...i, id: i.channelOutletsId, name: i.channelOutletsName })) },
                attachmentFileList: getFileData(resp.data.attachmentFileVOList, 'down'),
                ...res.data.contractOption == 2 ? {
                    relateContractUpload: getFileData(res.data.contractFile, 'down'),
                } :{},
                ...res.data.contractOption == 3 ?  {
                    explainFile: getFileData(res.data.explainFile, 'down')
                } : {},
                specialApprovalFile: getFileData(resp.data.specialFileVO, 'down'),
                priceList: commodityListRes.data.map((o:any, index:number) => ({...o,key: `${Date.now()}-${index}`})),
                estimateDeliveryTime: resp.data.estimateDeliveryTime ? dayjs(resp.data.estimateDeliveryTime).format('YYYY-MM-DD') : undefined,
                // projectCode: projectData.projectCode
            })
        } else {
            resolve({})
        }
    })
    const getProjectDetail = async (id: number) => {
        const res = await getProjectInfoByParam({ id })
        return res
    }
    useEffect(() => {
        id && getDetail().then((res: any) => {
            formRef.current?.setValues(res)
            formRef.current?.setSchema({
                'sceneType': {
                    disabled: true
                },
                projectName: {
                    disabled: true
                },
                isSpecialApproval: {
                    hidden: status == 23 ? false : true
                },
            })
        })
    }, [id])
    useEffect(() => {
        formRef.current?.setValues({
            createdByName: user.nickname,
            applicantName: user.outletsName,
            receiverCompanyName: History?.name,
            sceneType: user.rootOrgId == 1 ? 2 : 1
        })
        const options = formRef.current?.getSchemaByPath('sceneType')?.props?.options
        formRef.current?.setSchema({
            'sceneType': {
                props: {
                    options: options.filter((i: { value: number }) => i.value == (user.rootOrgId == 1 ? 2 : 1))
                }
            },
            'priceList': {
                props: {
                    sceneType: user.rootOrgId == 1 ? 2 : 1
                }
            }
        })

        user.rootOrgId == 1 && getDeptOrgTree().then((res) => {
            formRef.current?.setSchemaByPath('correspondingBusinessDeptId', {
                props: {
                    treeData: res.data
                }
            })
        })
        getSubordinateOutletsList({
            outletsId: user.outletsId,
            saleSystemOrgId: user.currentOrgId
        }).then(res => {
            setState((state) => ({
                ...state,
                outletsList: res.data
            }))
        })
        return () => {
            setState({})
        }
    }, [])
    const getImportData = async (data: any) => {
        let projectRes: any = { data: { customerName: '' } }
        projectRes = data.projectId ? await getProjectDetail(data.projectId) : {}
        const paymentTermList = data.paymentTerms?.filter((i: any) => !!i.termType).map((i: any) => ({
            ...i,
            settlementMethod: i?.settlementMethod?.toString()
        })) ?? []
        formRef.current?.setValues({
            ...data,
            estimateDeliveryTime: data.estimateDeliveryTime ? dayjs(data.estimateDeliveryTime).format('YYYY-MM-DD') : undefined,
            correspondingBusinessDeptId: data?.correspondingBusinessDeptID || projectRes?.data?.correspondingBusinessDept || undefined,
            contractOption: !!data.contractId ? 1 : undefined,
            projectInfo: {
                ...data,
                paymentTermList: paymentTermList,
                customerName: projectRes?.data?.customerName
            },
            priceList: data.priceList.map((o: any) => ({ ...o, productLineValue: data.productLineValue }))
        })
        data.contractId && getContractList(data?.projectId)
        formRef.current?.setSchema({
            'priceList': {
                props: {
                    productLineValue: data.productLineValue,
                    projectId: data.projectId,
                    contractId: data.contractId
                }
            },
            'correspondingBusinessDeptId': {
                props: {
                    treeData: [{
                        name: projectRes?.data?.correspondingBusinessDeptName,
                        id: projectRes?.data?.correspondingBusinessDept
                    }]
                }
            }
        })
        setDisabledSubmit(data?.priceList?.length > 0 ? false : true)
        let sta:any = {
            projectId: data.projectId,
                projectName: data.projectName,
                productLineValue: data.productLineValue,
                code: data.code,
                contractId: data.contractId,
                customerName: projectRes?.data?.customerName
        }
            setState((state) => ({
                ...state,
                ...sta
            }))
    }
    useEffect(() => {
        if (History?.type == 'import' && History?.data) {
            getImportData(History?.data)
        }
    }, [History?.type])

    const onSetOppty = useMemoizedFn(async (e: any) => {
        const res = await getProjectInfoByParam({ id: e.id })

        formRef.current?.setValues({
            projectName: e.name,
            projectInfo: {
                customerName: res.data.customerName,
            },
            correspondingBusinessDeptId: res.data.correspondingBusinessDept,
            priceList: undefined
        })
        setState((state: State) => ({
            ...state,
            projectId: e.id,
            customerName: res.data.customerName,
            projectName: e.name,
        }))
        formRef.current?.setSchema({
            'priceList': {
                props: {
                    projectId: e.id,
                    hasExecutorUnitPrice: state.outletsList?.map((o: any) => o.id).includes(res.data.executiveSubjectChannelOutletsId)
                }
            },
            'correspondingBusinessDeptId': {
                props: {
                    treeData: [{
                        name: res.data.correspondingBusinessDeptName,
                        id: res.data.correspondingBusinessDept
                    }]
                }
            }
        })
        getContractList(e.id)

    })
    const clearOppo = () => {
        setState((state: State) => ({
            ...state,
            projectId: undefined,
            projectName: undefined
        }))
        formRef.current?.setValues({
            projectName: undefined
        })
        formRef.current?.setSchemaByPath('priceList', {
            props: {
                projectId: undefined,
                hasExecutorUnitPrice: false
            }
        })
    }
    const InputRender = ({ value, disabled }: any) => <Input
        disabled={disabled}
        style={{ width: '200px' }}
        addonAfter={
            <Typography.Link disabled={disabled} onClick={() => setShowModal(true)}>
                选择
            </Typography.Link>
        }
        onChange={e =>
            !e.target.value && clearOppo()
        }
        placeholder='请选择'
        value={value}
        allowClear
    />

    const handleImportData = (data: any[]) => {
        const list = formRef.current?.getValueByPath('channelIdList') || []
        formRef.current?.setValues({
            channelIdList: [...list, ...data]
        })
    }
    const fileTransfer = (object: any) => {
        return {
            name: object.fileName,
            type: isImage(object.fileName) ? 1 : 2,
            ossUrl: object.ossUrl,
            size: object.size
        }
    }
    const onSubmit = useMemoizedFn(() => {
        formRef.current?.validateFields().then(values => {
            setSubmitLoading(true)
            const { outletsList, ...rest} = state
            const data = {
                ...values, ...rest,
                attachmentFileList: values.attachmentFileList?.map(fileTransfer),
                productLineValue: state.productLineValue,
                ...status == 23 && values.isSpecialApproval ==1 ? { specialApprovalFile: fileTransfer(values.specialApprovalFile) }:{},
                channelIdList: values?.channelIdList?.map((i: {id: number}) => i.id)
            }

        if ([2].includes(values.contractOption)) {
            data.contractFile = fileTransfer(values.relateContractUpload)
        }
            if ([3].includes(values.contractOption)) { 
                data.explainFile = fileTransfer(values.explainFile)
            }
        if (id) {
            updatePreApply({ id: id, ...data, estimateDeliveryTime: dayjs(data.estimateDeliveryTime) }).then(res => {
                if (res.code == "00000") {
                    message.success('保存预报单成功')
                    ReactBus.$emit('closeCurrentPage')
                }
            }).finally(() => {
                setSubmitLoading(false)
            }).catch((err) => {
               const e = err?.response?.data || err
                e?.popupType == 2 && showSubmitError('保存',e?.code, e?.msg,e?.data)
            })

        } else {
            createPreApply(data).then(res => {
                if (res.code == "00000") {
                    message.success('新增预报单成功')
                    ReactBus.$emit('closeCurrentPage')
                }
            }).finally(() => {
                setSubmitLoading(false)
            }).catch(({ code, msg, data, popupType }) => {
                popupType == 2 && showSubmitError('新增',code, msg, data)
            })
        }

        })
})
const showSubmitError = (type: string,code: string, msg:string, data: any[]) => {
    return modal.open({
        title: `${type}失败`,
        width: 1000,
        description: `${type}预报申请`,
        content: msg,
        warningMsg: '操作失败，请检查',
        type: code == 'G2664' ? 'table' : 'text',
        tableContent: <Table columns={[{
            title: '序号',
            render: (_, record: any, index: number) => index + 1
        }, {
            title: '商品型号',
            dataIndex: 'model',
            width: 160,
            render: text => (text ? text : '--')

        }, {
            title: '商品编码',
            dataIndex: 'code',
            width: 160,
            render: text => (text ? text : '--')

        }, {
            title: '生产用编码',
            dataIndex: 'productionCode',
            width: 160,
            render: text => (text ? text : '--')
        },
        {
            title: '失败原因',
            dataIndex: 'reason',
        }]
        } dataSource={data} pagination={false}></Table>,
        footer: [
            {
                key: 'submit',
                type: 'primary',
                onClick: () => modal.close(),
                btnText: '确定'
            }]
    })
    }
    const getContractList = (id?: number) => {
        id && getContractInfoByProjectId(id).then(res => {
            formRef.current?.setSchemaByPath('contractId', {
                props: {
                    options: res?.data
                }
            })
        })
    }
    const watch = {
        '#': (allValues: object) => { // '#': () => {} 等同于 onValuesChange
            console.log('表单 allValues：', allValues);
        },
        'contractOption': (value: number) => {
            if (value != 1) {
                formRef.current?.setSchemaByPath('priceList', {
                    props: {
                        contractId: undefined
                    }
                })
            } else {
                getContractList(state?.projectId)
            }
            !value && resetContract()
        },
        'contractId': (value: number) => {
            setState((state: State) => ({ ...state, contractId: value }))
            formRef.current?.setSchemaByPath('priceList', {
                props: {
                    contractId: value
                }
            })
        },
        priceList: (value: any[]) => {
            if (['create'].includes(type)) {
                if (value?.length > 0) {
                    const productLineValue = History?.type == 'import' ? value?.[value.length - 1].productLineValue : value?.[0]?.productLineValue
                    setState((state: State) => ({ ...state, productLineValue: productLineValue }))
                    formRef.current?.setSchemaByPath('priceList', {
                        props: {
                            productLineValue: productLineValue
                        }
                    })
                }
            }
            setDisabledSubmit(!value || value?.length == 0)
        }
    };
    const resetContract = () => {
        formRef.current?.setValues({
            contractId: undefined,
            relateContractUpload: undefined,
            explainFile: undefined
        })
        setState((state) => ({
            ...state,
            contractId: undefined
        }))
    }

    const blank = () => <></>
    const customImportButton = (e: { id: number }[]) => {
        return (
            <ChooseModalAdapter
                title="选择项目"
                searchObj={{
                    outletsId: '1',
                }}
                schemaList={{
                    nameAllLike: {
                        type: 'string',
                        title: '客户名称',
                        widget: 'input',
                        placeholder: '请输入客户名称',
                        props: {
                            maxLength: 100
                        }
                    }
                }}
                columns={[
                    { title: '客户名称', dataIndex: 'name' },
                ]}
                disabledIds={e?.map(o => o.id?.toString())}
                getList={getCustomerList}
                type="checkbox"
                onImport={handleImportData}
                //   transformData={(selectedData) => {
                //     // 自定义数据转换
                //     return selectedData.map((item: any) => ({
                //       name: item.projectName,
                //       code: item.projectCode,
                //       amount: item.totalAmount,
                //       quantity: 1,
                //       remark: item.description,
                //       id: item.id,
                //     }));
                //   }}
                buttonText="选择客户"
                buttonType="primary"
            />)
    }

    return (
        <div style={{ paddingBottom: '50px' }} className={modules['pre-apply-create']}>
            {type == 'create' ?
                <div className={modules['title']}>预报单</div>
                :
                <Space size={'small'}>
                    <h3 style={{ marginBottom: 0 }}>预报单号：{state.code}</h3>
                    <div
                        style={{
                            background: getStatusColor(status),
                            color: '#ffffff',
                            fontSize: 12,
                            padding: '2px 6px'
                        }}
                    >
                        {dict.finance_forecast_quotation_status[status] ?? ''}
                    </div>
                </Space>
            }
            {
                type == 'create' ?
                    <FormRender
                        style={{marginBottom: 48}}
                    schema={{
                        type: 'object',
                        column: 3,
                        labelWidth: 140,
                        colon: true,
                        displayType: 'row',
                        properties: {
                            opptyProjectId1: {
                                type: 'string',
                                widget: 'titleBar',
                                readOnlyWidget: 'titleBar',
                                span: 24,
                                props: {
                                    label: '基本信息'
                                }
                            },
                            createdByName: {
                                title: '创建人',
                                type: 'string',
            
                                widget: 'html',
                            },
                            applicantName: {
                                title: '申请方',
                                type: 'string',
                                widget: 'html',
                            },
                            receiverCompanyName: {
                                title: '受理方',
                                type: 'string',
                                widget: 'html',
                            },
                        }
                    }}
                    initialValues={{
                        createdByName: user.nickname,
                        applicantName: user.outletsName,
                        receiverCompanyName: History?.name,
                    }}
                /> :
                    <div className={modules.info}>
                        {[{ name: '创建人', value: 'createdByName'}, {name: '申请方',value: 'applicantName'}, {name: '受理方', value: 'receiverCompanyName'}].map((item, index) => {
                const value = state?.[item.value as keyof State] as any ?? '--'
                const info = (
                    <div className={modules.layout} key={index}>
                        <span className={modules['info-name']}>{item.name}</span>
                        <div className={modules.value}>
                            {showStringByLength(value, 12)}
                        </div>
                    </div>
                )
                return info
            })}
        </div>}
            <FormRender
                ref={formRef}
                watch={watch}
                removeHiddenData={false}
                schema={schema(customImportButton)}
                widgets={{ optionView, radioHasReset, InputRender, commodityList, termSelect, blank }}
            />
            <div style={{ display: 'flex', justifyContent: 'center', position: 'fixed', borderTop: '1px solid #ecebf0', zIndex: 1000, bottom: 0, left: 0, right: 0, background: 'white', paddingTop: '12px' }}>
                <Space size={16} direction="horizontal" align="center">
                    <Button key="back" type="primary" ghost onClick={() => ReactBus.$emit('closeCurrentPage')}>
                        取消
                    </Button>

                    <Button key="submit" type="primary" loading={submitLoading} disabled={disabledSubmit} onClick={onSubmit}>
                        {id ? '保存' : '新增'}
                    </Button>
                </Space>
            </div>
            {showModal && <ChooseModal
                visible={showModal}
                schemaList={chooseOpptyList}
                title="选择项目"
                disabledIds={[state.projectId?.toString() as React.Key]}
                columns={opptyListColumns(dict)}
                onSubmit={(e: any) => onSetOppty(e)}
                getList={pageLeadingList}
                onClose={() => setShowModal(false)}
                type="radio"
                bottomTip={
                    <div style={{
                        width: 'calc(100% + 32px)',
                        backgroundColor: '#ffe0e0',
                        color: '#FF0000',
                    padding: '4px 10px',
                    margin: '12px -16px -16px -16px'
                    }}><img
							src={warningIcon}
							style={{ marginRight: '5px', marginBottom: '2px' }}
							height={14}
							width={14}
						/>注意：【关联项目】切换，【预报清单】将被清除</div>}
            />}
            {ModalDOM}
        </div>
    )
}