import TitleBar from "@/components/title-bar"
import { ICommodityApi, IReplyType, ISeriesTree, ITechnologyItem, ITechnologyReply, ITechnologyReplyPricingDTOS } from "../../interface"
import { FormDetail } from "../form-detail"
import { consultFormConfig, dict, isReplySchema, pricingColumns, productModelColumns, techReplySchema, searchTreeById, pricingRepliesColumns, remarkText, remarkReplyText, addConsultFormConfig, sjbApplyColumns, replyMethodSchema } from "../../config"
import { REPLY_TYPE } from "../../children"
import FormRender, { FormInstance as FormRenderInstance } from "@/components/form-render"
import { useEffect, useMemo, useRef, useState } from "@shared/deps/react"
import ProductType from '../product-type'
import { Form, FormInstance, message, Modal, Table } from "@shared/deps/antd"
import ExpandableTable from "../pricing-dom"
import modules from '../../index.module.scss'
import { useSetState } from "ahooks"
import { ExclamationCircleTwoTone } from '@ant-design/icons'

interface IProps extends ICommodityApi {
    openType: "check" | "approve" | "receive"
    technologyReply?: ITechnologyReply
    checkEditPermission: Record<string, Record<string, {
        check: boolean;
        edit?: boolean;
        name?: string;
    }>>
    technologyItem?: ITechnologyItem
    technologyReplyPricingDTOS?: {
        pricingReplies: ITechnologyReplyPricingDTOS[];
    }
    seriesTree?: ISeriesTree[]
    pricingingform: FormInstance<any>
    consultForm: React.RefObject<FormRenderInstance>
    isReplyForm: React.RefObject<FormRenderInstance>
    techReplyForm: React.RefObject<FormRenderInstance>
    addConsultForm: React.RefObject<FormRenderInstance>
    // 答复类型 1是商经部 2是商技部 3是商经部最终答复销售公司
    // replyType: 1 | 2 | 3
    replyType: IReplyType
    isAllDisabled?: boolean
    SJBOpen?: boolean
    setSJBOpen?: React.Dispatch<React.SetStateAction<boolean>>
    needTechReplyCanChange?: boolean
    // 答复方式
    replyMethod?: React.RefObject<FormRenderInstance>
    // 答复方式控制显示
    replyMethodOpen?: boolean
    setReplyMethodOpen?: React.Dispatch<React.SetStateAction<boolean>>
    onVariablesMapChange?: ((values: Record<string, any> | undefined) => void) | undefined
}

export type IMaterialItem = {
    commodityCode: string
    model: string
    productionCode: string
    qty: number
    skuName: string
    type: number | string
    unit: string
    warningMsg?: string
    signalCode?: string
}

export default function Index(props: IProps) {
    const {
        openType,
        technologyReply,
        checkEditPermission,
        technologyItem,
        technologyReplyPricingDTOS,
        seriesTree,
        pricingingform,
        consultForm,
        isReplyForm,
        addConsultForm,
        replyType,
        techReplyForm,
        isAllDisabled,
        SJBOpen,
        setSJBOpen,
        needTechReplyCanChange = true,
        commodityPageForConsultOrderV2,
        commodityPageForConsultOrderV3,
        replyMethod,
        replyMethodOpen,
        setReplyMethodOpen,
        onVariablesMapChange
    } = props
    const titleNameList = {
        1: '商经部处理',
        2: '商技部答复',
        3: '商经部最终答复销售公司',
        4: '商经部其他科室答复'
    }
    // const titleName = replyType === 1 ? '商经部答复' : '商技部答复'
    const titleName = titleNameList[replyType]
    const [modalData, setModalData] = useSetState<{
        open: boolean
        oldProductType?: string
        newProductType?: string
    }>({
        open: false,
    })
    const [modalChangeReplyData, setModalChangeReplyData] = useSetState<{
        open: boolean
        newNeedTechReply?: number,
        oldNeedTechReply?: number
    }>({
        open: false,
        oldNeedTechReply: 1
    })
    const watch = {
        referenceModel: (e: {
            value: number
            label?: string
            productionCode?: string
            commodityCode?: string
            series: string
        }) => {
            // console.log(seriesTree);
            // console.log(technologyItem);

            if (e?.label) {
                consultForm?.current?.setValues({
                    referenceModelMaterialCode: e.productionCode || e.commodityCode,
                    series: e.series
                })
            } else {
                consultForm?.current?.setValues({
                    referenceModelMaterialCode: '',
                    series: technologyItem?.categoryName ? technologyItem?.categoryName : seriesTree && searchTreeById({ id: 1, children: seriesTree }, technologyItem?.categoryId)?.name
                })
            }
        },
        productType: (e: string) => {
            const applicationModel = consultForm?.current?.getValueByPath('applicationModel')
            if (e === '1') {
                if (applicationModel?.value) {
                    setModalData({
                        open: true,
                        newProductType: e,
                    })
                }
            } else {
                setModalData({
                    newProductType: e,
                    oldProductType: e
                })
            }
            // 申请型号有值的时候，需要把型号塞进去，让申请型号的rules校验，应对标准机用了不可用的申请型号，然后修改为不是标准机后，校验成功
            if (applicationModel?.value) {
                consultForm?.current?.setValueByPath('applicationModel', { ...applicationModel, productType: e })
            }
        }
    }

    const [isShowReply, setIsShowReply] = useState(true)

    useEffect(() => {
        // 不需要商技部答复是否才隐藏 或 是否需要商技部答复不需要显示，为空和1都要展示
        if (technologyReply?.needTechReply === 0 || !checkEditPermission?.deliveryReply?.needTechReply.check) {
            technologyReply?.needTechReply === 0 && setModalChangeReplyData({
                oldNeedTechReply: 0
            })
            setIsShowReply(false)
        } else {
            setIsShowReply(true)
        }
    }, [technologyReply?.needTechReply, checkEditPermission])

    const isReplywatch = {
        needTechReply: async (e: number) => {
            setModalChangeReplyData({
                open: true,
                newNeedTechReply: e
            })
        }
    }

    const replyeMethodWatch = {
        technologyConsultReplyType: (e: number[]) => {
            if (e?.some(item => [2, 3].includes(item))) {
                console.log('拉了1')
                setReplyMethodOpen && setReplyMethodOpen?.(false)
            } else {
                console.log('拉了2')
                console.log(setReplyMethodOpen);
                
                setReplyMethodOpen && setReplyMethodOpen?.(true)
            }
            // 更新条件变量到审批模板中
            onVariablesMapChange && onVariablesMapChange?.({
                technologyConsultReplyType: e?.[0]
            })
        },
        technologyConsultReplyTypeSjb: (e: number) => {
            if ([2, 3]?.includes(e)) {
                setReplyMethodOpen && setReplyMethodOpen?.(false)
            } else {
                setReplyMethodOpen && setReplyMethodOpen?.(true)
            }
            // 更新条件变量到审批模板中
            onVariablesMapChange && onVariablesMapChange?.({
                technologyConsultReplyType: e
            })
        }
    }

    const prictDommm = useMemo(() => {
        console.log(technologyReplyPricingDTOS,'technologyReplyPricingDTOStechnologyReplyPricingDTOS');
        
        return (
            <Form form={pricingingform}>
                <ExpandableTable
                    form={pricingingform}
                    type="edit"
                    dict={dict}
                    onSetImport={(list: IMaterialItem[]) => {
                        const items: Partial<IMaterialItem>[] = list?.map(i => {
                            return {
                                type: i.type && String(i.type),
                                commodityCode: i.commodityCode,
                                commodityProductionCode: i.productionCode,
                                modelOrName: i.skuName,
                                unit: i.unit,
                                qty: i.qty,
                                code: i.productionCode,
                                warningMsg: i.warningMsg,
                                signalCode: i?.signalCode
                            }
                        })
                        if (items.findIndex(i => i.type == 3) == -1) {
                            items.unshift({ type: '3' })
                        }
                        pricingingform.setFieldValue('materialDetailList', items)
                        // console.log(newValue)
                    }}></ExpandableTable>
                {/* <div style={{ color: '#ff4d4f' }}>{errorText}</div> */}
            </Form>
        )
    }, [technologyReplyPricingDTOS])

    // 第三个节点且有最终答复 或 不是第三个节点
    const isThird = (replyType === 3 && technologyReply?.replyContent) || (replyType !== 3)

    return <>
        <TitleBar label={titleName} style={{ marginBottom: titleName === '商经部最终答复销售公司' ? '6px' : '16px' }}></TitleBar>
        {
            // 答复方式
            // 商经部答复的时候选否才显示，商技部答复显示
            ((replyType === 3 && !SJBOpen) || replyType === 2) && <FormRender
                ref={replyMethod}
                schema={replyMethodSchema(checkEditPermission, 'deliveryReply', isAllDisabled, replyType)}
                watch={replyeMethodWatch}
            ></FormRender>
        }
        {
            // 查看
            openType === 'check' ?
                // 
                technologyReply?.id &&
                <>

                    <div className={modules.card} style={{ margin: '0px 1px 64px 1px' }}>
                        {(replyType !== 1 && replyMethodOpen) && <TitleBar label="产品选型信息"></TitleBar>}
                        <FormDetail
                            labelStyle={{
                                fontWeight: 'bold'
                            }}
                            columns={productModelColumns(checkEditPermission.deliveryReply, replyType, replyMethodOpen)}
                            datas={technologyReply}></FormDetail>
                        {
                            // 是核价，可查看
                            technologyItem?.consultPricingInfo && Object.values(checkEditPermission?.technologyReplyPricingDTOS).findIndex(v => v.check) > -1 && (replyType !== 1 && replyMethodOpen) ?
                                <div style={{ marginBottom: '20px' }}>
                                    <TitleBar label="核价物料信息" style={{ marginTop: '48px' }}></TitleBar>
                                    {/* <FormDetail
                                    columns={pricingColumns(
                                        checkEditPermission[REPLY_TYPE.PRICINGREPLIES],
                                        // technologyReplyPricingDTOS
                                    )}
                                    labelStyle={{ width: '0px' }}
                                    valueStyle={{ width: '100%'}}
                                    datas={technologyReplyPricingDTOS}
                                ></FormDetail> */}
                                    <Table
                                        columns={pricingRepliesColumns}
                                        rowKey={(record: any) => record.key}
                                        dataSource={technologyReplyPricingDTOS?.pricingReplies}
                                        pagination={false}
                                    ></Table>
                                    {/* <div style={{ marginBottom: '45px' }}></div> */}
                                </div> : <></>
                        }
                        {
                            (replyType === 2 && !replyMethodOpen) && <>
                                {/* <TitleBar label="商经部说明" style={{ marginTop: '48px' }}></TitleBar> */}
                                <FormDetail
                                    labelStyle={{
                                        fontWeight: 'bold'
                                    }}
                                    columns={sjbApplyColumns(checkEditPermission.deliveryReply, replyType)}
                                    datas={technologyReply}></FormDetail>
                            </>
                        }
                        {
                            replyType === 3 && <>
                                {/* <TitleBar label="商经部说明" style={{ marginTop: '48px' }}></TitleBar> */}
                                <FormDetail
                                    labelStyle={{
                                        fontWeight: 'bold'
                                    }}
                                    columns={sjbApplyColumns(checkEditPermission.deliveryReply, replyType)}
                                    datas={technologyReply}></FormDetail>
                            </>
                        }
                    </div>
                </>
                :
                <>
                    {
                        replyType === 1 && <div style={{ margin: '0 16px 24px 16px'}}>
                            {
                                replyType === 1 && <div style={{ position: 'relative' }}>
                                    <FormRender
                                        ref={isReplyForm}
                                        schema={isReplySchema(checkEditPermission, 'deliveryReply', isAllDisabled)}
                                        watch={isReplywatch}
                                    ></FormRender>
                                    {/* {checkEditPermission?.deliveryReply?.needTechReply.check && remarkReplyText} */}
                                </div>
                            }
                            {
                                replyType === 1 && isShowReply && <>
                                    {/* <TitleBar label="商经部说明" style={{ marginTop: '48px' }}></TitleBar> */}
                                    <FormRender
                                        widgets={{ remarkText }}
                                        style={{ marginTop: 20 }}
                                        ref={techReplyForm}
                                        schema={techReplySchema(checkEditPermission, 'deliveryReply', isAllDisabled)}
                                    ></FormRender>
                                </>
                            }
                        </div>
                    }
                    {
                        replyType !== 1 && <div className={modules.card} style={{ margin: replyType === 3 ? '0px 1px 16px 1px' : '0px 1px 44px 1px' }}>

                            {
                                replyMethodOpen && <>
                                    <FormRender
                                        ref={consultForm}
                                        schema={consultFormConfig(checkEditPermission, 'deliveryReply', replyType, commodityPageForConsultOrderV2, commodityPageForConsultOrderV3, isAllDisabled)}
                                        widgets={{ TitleBar, ProductType }}
                                        watch={watch}
                                    ></FormRender>
                                    {/* {prictDommm} */}
                                    {
                                        // 是核价，可编辑
                                        technologyItem?.consultPricingInfo ? (
                                            Object.values(checkEditPermission?.technologyReplyPricingDTOS).findIndex(v => v.edit) > -1 && !isAllDisabled ?
                                                <div style={{ marginBottom: '20px' }}>
                                                    <TitleBar label={'核价物料信息'} style={{ marginTop: '48px' }}></TitleBar>
                                                    {prictDommm}
                                                </div> : Object.values(checkEditPermission?.technologyReplyPricingDTOS).findIndex(v => v.check) > -1 ?
                                                    <div style={{ marginBottom: '20px' }}>
                                                        <TitleBar label="核价物料信息" style={{ marginTop: '48px' }}></TitleBar>
                                                        {/* <FormDetail
                                                columns={pricingColumns(
                                                    checkEditPermission[REPLY_TYPE.PRICINGREPLIES],
                                                    // technologyReplyPricingDTOS
                                                )}
                                                labelStyle={{ width: '0px' }}
                                                datas={technologyReplyPricingDTOS}
                                            ></FormDetail> */}
                                                        <Table
                                                            columns={pricingRepliesColumns}
                                                            rowKey={(record: any) => record.key}
                                                            dataSource={technologyReplyPricingDTOS?.pricingReplies}
                                                            pagination={false}
                                                        ></Table>
                                                        {/* <div style={{ marginBottom: '45px' }}></div> */}
                                                    </div> : <></>
                                        ) : <></>
                                    }
                                </>
                            }

                            {
                                (replyType === 3 || (replyType === 2 && !replyMethodOpen)) && <FormRender
                                    ref={addConsultForm}
                                    schema={addConsultFormConfig(checkEditPermission, 'deliveryReply', replyType, isAllDisabled)}
                                    widgets={{ TitleBar, ProductType }}
                                    watch={watch}
                                ></FormRender>
                            }

                        </div>
                    }


                </>
        }
        <Modal
            // title={<span style={{ fontSize: '20px', fontWeight: 'bold' }}>修改产品类型</span>}
            title='修改产品类型'
            open={modalData?.open}
            okText='继续'
            onOk={() => {
                consultForm?.current?.setValueByPath('productType', modalData?.newProductType)
                consultForm?.current?.setValueByPath('applicationModel', undefined)
                setModalData({
                    open: false
                })
            }}
            onCancel={() => {
                consultForm?.current?.setValueByPath('productType', modalData?.oldProductType)
                setModalData({
                    open: false
                })
            }}>
            <div style={{ padding: '16px' }}>
                <div style={{ fontSize: '18px', fontWeight: 'bold' }}>标准机的申请型号必须是已上架的产品</div>
                <div style={{ margin: '8px 0' }}>
                    <span style={{ color: '#666666' }}>更改产品类型后需要重新选择申请型号</span>
                </div>
                <div style={{ position: 'relative' }}>
                    <ExclamationCircleTwoTone style={{ position: 'absolute', left: '-20px', top: '4px' }} twoToneColor="#FF5F67" />
                    <span style={{ color: '#FF5F67' }}>你还要继续吗？</span>
                </div>
            </div>
        </Modal>
        <Modal
            title='提示'
            open={modalChangeReplyData?.open}
            okText='继续'
            onOk={() => {
                // 设置值的方法，把设置完的值设为旧值，清空数据
                const setValue = () => {
                    isReplyForm.current?.setValueByPath('needTechReply', modalChangeReplyData?.newNeedTechReply)
                    setModalChangeReplyData({
                        open: false,
                        oldNeedTechReply: modalChangeReplyData?.newNeedTechReply
                    })
                    consultForm?.current?.resetFields()
                    addConsultForm?.current?.resetFields()
                }
                consultForm?.current?.setErrorFields([
                    { name: 'productType', error: [] },
                    // { name: 'applicationModel', error: [] },
                    { name: 'referenceModel', error: [] },
                    { name: 'selectionReport', error: [] },
                ])
                setReplyMethodOpen && setReplyMethodOpen?.(true)
                if (modalChangeReplyData?.newNeedTechReply === 1) {

                    setIsShowReply(true)
                    setSJBOpen && setSJBOpen(true)
                    setValue()
                } else {
                    // 有商技部数据不可切换
                    if (needTechReplyCanChange) {
                        setIsShowReply(false)
                        setSJBOpen && setSJBOpen(false)
                        setValue()
                    } else {
                        isReplyForm.current?.setValueByPath('needTechReply', 1)
                        setModalChangeReplyData({
                            open: false,
                        })
                        message.error('商技部已录入答复内容')
                    }
                }
            }}
            onCancel={() => {
                // 取消设置为旧值
                setModalChangeReplyData({
                    open: false,
                })
                isReplyForm.current?.setValueByPath('needTechReply', modalChangeReplyData?.oldNeedTechReply)
            }}
        >
            <div>已填写答复信息会被清空，是否继续</div>
        </Modal>
    </>
}