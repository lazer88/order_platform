import FormRender, { FormInstance } from "@/components/form-render"
import { useEffect, useMemo, useRef, useState } from "@shared/deps/react"
import { Button, Input, Space, Typography } from "@shared/deps/antd"
import ReactBus from '@/utils/react-bus'
import { radioHasReset } from '@shared/src/views/pre-apply/config'
import { useSelector } from "react-redux"
import { StoreState } from "@/store";
import ChooseModal from "@/components/choose-modal"
import { getDictDetails, ObjectMapStructure } from "@/utils/dict.handler"
import { useBoolean } from "@/hooks"
import { useMemoizedFn } from "@shared/deps/ahooks"
import dayjs from "dayjs"
import { message } from "antd/lib"
import { optionView } from "@shared/src/views/consult-hvac/config"
import { chooseOpptyList, opptyListColumns } from "@/views/consult/consult-price/common/create/config"
import { getContractInfoByProjectId, getDeptOrgTree, getProjectInfoByParam, getSubordinateOutletsList, pageLeadingList } from "@/api/finance/price-apply"
import ChooseModalAdapter from "@/components/choose-modal-adapter"
import { createPreApply, getCustomerList, getPreApplySummary, getPreApplyDetail, getPreApplyProjectInfo, getPreApplyCommodityList, updatePreApply, getPreApplyRegionScope } from "@/api/finance/pre-apply"
import commodityList from "./components/commodity-list"
import { schema } from "../config"
import { isImage } from "@/utils/common"
import modules from './index.module.scss'
import ConfirmModal from "@shared/src/components/confirm-modal"
import useConfirmModal from "@/hooks/use-comfirm-modal"
import { getStatusColor } from "../view/config"
import { getFileData } from "../../price-apply/add/const"
import { useLocation } from "react-router-dom"
const dict = await getDictDetails(
    `consult_order_delivery_status,oppty_project_status,oppty_participation_mode,consult_product_type,finance_price_application_status`,
    false,
    ObjectMapStructure
)
type State = {
    code?: string //预报单号
    projectId?: number
    contractId?: number
    customerName?: string
    projectName?: string
    correspondingBusinessDeptId?: number
    contractName?: string
    outletsList?: string[]
    productLineValue?: number
}
export default ({ id, status, type = 'create' }: { id: number; status: number, type: string }) => {
    const { user } = useSelector((store: StoreState) => store.counter)
    const { state: History } = useLocation()
    const formRef = useRef<FormInstance>(null)
    const [state, setState] = useState<State>({
    })
    const [modal, ModalDOM] = useConfirmModal()
    const [showModal, setShowModal] = useState<boolean>(false)
    const [submitLoading, setSubmitLoading] = useState(false)

    const getDetail = () => new Promise(async (resolve, reject) => {
        if (id) {
            const res = await getPreApplySummary({ forecastQuotationId: id })
            const resp = await getPreApplyDetail({ forecastQuotationId: id })
            let projectRes:any = {}
            if (res.data.sceneType == 1) {
                projectRes = await getPreApplyProjectInfo({ forecastQuotationId: id })
                setState({
                    projectId: projectRes.data?.projectId,
                    customerName: projectRes.data.customerName,
                    projectName: projectRes.data.projectName,
                })
            } else {
                projectRes = await getPreApplyRegionScope({ forecastQuotationId: id })
            }
            const commodityListRes = await getPreApplyCommodityList({ forecastQuotationId: id })
            getContractList(res.data.projectId)
            setState({
                code: res.data.code,
                contractId: res.data.contractId,
                correspondingBusinessDeptId: res.data.correspondingBusinessDeptId
            })
            formRef.current?.setSchemaByPath('priceList', {
                props: {
                    projectId: res.data.projectId,
                    contractId: res.data.contractId,
                    productLineValue: resp.data.productLineValue,
                    hasExecutorUnitPrice: res.data.showFlagB
                }
            })

            resolve({
                ...res.data,
                ...resp.data,
                ...res.data.sceneType == 1 ? {
                    projectInfo: {
                        ...res.data,
                        ...resp.data,
                        ...projectRes.data,

                        isStrategicHeadquartersCustomer: !!projectRes.data.isStrategicHeadquartersCustomer ? 1 : 0,
                        paymentTermList: projectRes.data.paymentTermVOList
                    }
                } : { customerList: projectRes.data },
                correspondingBusinessDeptId: resp.data.correspondingBusinessDeptName,
                attachmentFileList: getFileData(resp.data.attachmentFileVOList, 'down'),
                ...res.data.contractOption == 2 ? {
                    relateContractUpload: getFileData(res.data.contractFile, 'down'),
                }: {
                explainFile: getFileData(res.data.contractFile, 'down')},
                priceList: commodityListRes.data,
                estimateDeliveryTime: resp.data.estimateDeliveryTime ? dayjs(resp.data.estimateDeliveryTime).format('YYYY-MM-DD HH:mm:ss') : undefined,
                // projectCode: projectData.projectCode
            })
        } else {
            resolve({})
        }
    })
    useEffect(() => {
        id && getDetail().then((res: any) => {
            formRef.current?.setValues(res)
            formRef.current?.setSchema({
                'sceneType': {
                    disabled: true
                },
                projectName: {
                    disabled: true
                }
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
                    options: options.filter((i: {value: number}) => i.value == (user.rootOrgId == 1 ? 2 : 1))
                }
            },
            'priceList': {
                props: {
                    sceneType: user.rootOrgId == 1 ? 2 : 1
                }
            }
        })
    
        getDeptOrgTree().then((res) => {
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
    }, [])
    const onSetOppty = async (e: any) => {
        const res = await getProjectInfoByParam({ id: e.id })
        formRef.current?.setValues({
            projectName: e.name,
            projectInfo: {
                customerName: res.data.customerName,
            },
            correspondingBusinessDeptId: res.data.correspondingBusinessDeptName
        })
        setState((state: State) => ({
            ...state,
            projectId: e.id,
            customerName: res.data.customerName,
            projectName: e.name,
            correspondingBusinessDeptId: res.data.correspondingBusinessDept
        }))
        formRef.current?.setSchemaByPath('priceList', {
            props: {
                projectId: e.id,
                hasExecutorUnitPrice: state.outletsList?.map((o:any)=> o.id).includes(res.data.executiveSubjectChannelOutletsId)
            }
        })
        getContractList(e.id)

    }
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
    // useEffect(() => {
    //     formRef.current?.setValues(state)
    // }, [state])


    const handleImportData = (data: any[]) => {
        formRef.current?.setValues({
            customerList: data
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
    const onSubmit = () => {
        formRef.current?.validateFields().then(values => {
            const data = {
                ...values, ...state,
                attachmentFileList: values.attachmentFileList?.map(fileTransfer),
                productLineValue: state.productLineValue || 2,
                channelIdList: values?.customerList?.map((i: {id: number}) => i.id)
            }
            if ([2, 3].includes(values.contractOption)) {
                data.contractFile = fileTransfer(values.relateContractUpload || values.explainFile)
            }
            if (id) {
                updatePreApply({ id: id, ...data }).then(res => {
                    if (res.code == "00000") {
                        message.success('保存预报单成功')
                        ReactBus.$emit('closeCurrentPage')
                    }
                })
            } else {
                createPreApply(data).then(res => {
                    if (res.code == "00000") {
                        message.success('新增预报单成功')
                        ReactBus.$emit('closeCurrentPage')
                    }
                }).catch(({ code, msg, data, popupType }) => {
                    popupType == 2 && modal.open({
                        title: '新增失败',
                        description: '新增预报申请',
                        content: msg,
                        warningMsg: '操作失败，请检查',
                        footer: [
                            {
                                key: 'submit',
                                type: 'primary',
                                onClick: () => modal.close(),
                                btnText: '确定'
                            }]
                    })
                })
            }

        })
    }
    const getContractList = (id?: number) => {
        id && getContractInfoByProjectId(id).then(res => {
            formRef.current?.setSchemaByPath('contractId', {
                props: {
                    options: res?.data?.map((i: { contractName: string; id: string }) => {
                        return { label: i.contractName, value: i.id }
                    })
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
            if (type == 'create') {
            setState((state: State) => ({ ...state, productLineValue: value[0]?.productLineValue }))
            formRef.current?.setSchemaByPath('priceList', {
                props: {
                    productLineValue: value[0]?.productLineValue
                }
            })
            }
                
        }
    };
    const resetContract = () => {
        formRef.current?.setValues({
            contractId: undefined,
            relateContractUpload: undefined,
            explainFile:undefined
        })
        setState((state) => ({
            ...state,
            contractName: undefined,
            contractId:undefined
        }))
    }
    const onChangeContract = (value: object) => {
        setState((state: State) => ({
            ...state,
            ...value
        }))
    }
    const customImportButton = (e: {id: number}[]) => {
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
            {type == 'create' ? <h2>预报单</h2> : <h3>预报单号：{state.code} {<span
                        style={{
                            background: getStatusColor(status),
                            color: '#ffffff',
                            margin: '0 10px'
                        }}
                    >
                        {dict.finance_price_application_status[status] ?? ''}
                    </span>}</h3>}
            <FormRender
                ref={formRef}
                watch={watch}
                removeHiddenData={false}
                schema={schema(customImportButton, onChangeContract)}
                widgets={{ optionView, radioHasReset, InputRender, commodityList }}
            />
            <div style={{ display: 'flex', justifyContent: 'center', position: 'fixed', borderTop: '1px solid #ecebf0', zIndex: 1000, bottom: 0, left: 0, right: 0, background: 'white', paddingTop: '12px' }}>
                <Space size={16} direction="horizontal" align="center">
                    <Button key="back" onClick={() => ReactBus.$emit('closeCurrentPage')}>
                        取消
                    </Button>

                    <Button key="submit" type="primary" loading={submitLoading} onClick={onSubmit}>
                        {id ? '保存' : '提交'}
                    </Button>
                </Space>
            </div>
            {showModal && <ChooseModal
                visible={showModal}
                schemaList={chooseOpptyList}
                title="选择项目"
                searchObj={{
                    // userId: user.id,
                    // listTypeList: [1, 2],
                    // projectStatusList: [4, 90, 93, 193] //跟进中、已中标、已完结、已签单
                }}
                disabledIds={[state.projectId as React.Key]}
                columns={opptyListColumns(dict)}
                onSubmit={(e: any) => onSetOppty(e)}
                getList={pageLeadingList}
                onClose={() => setShowModal(false)}
                type="radio"
            />}
            {ModalDOM}
        </div>
    )
}