// import InlineUpload from "@/components/form-render/components/inline-upload-second";

import { useLocalStorageState, useMemoizedFn, useSetState } from '@shared/deps/ahooks';
import { Button, Dropdown, Form, MenuProps, message, Modal, Steps } from '@shared/deps/antd'
import { useEffect, useMemo, useState } from '@shared/deps/react';
import modules from './index.module.scss'
import ResultModal, { ModuleProps } from "@/views/auth-management/common-components/result-modal";
import { DELIVERY_PERMISSION_URL } from "@/views/order-management/delivery/components/const";
import { downloadFileFromStream, downloadFileFromUrl, getBtnJurisdiction } from "@/utils";
import { confirmImportBillingInfo, confirmImportShippedInfo, downloadImportShippedFailList, importBillingInfo, importShippedInfo, orderDeliveryErpExport } from "@/api/order-mangement/delivery";
import InlineUploadSecond from "./inline-upload-second";
import { secondOrderConsultImportFailList } from "@/api/consult/order";

type BtnState = {
    // 导入按钮数据状态
    deriveLoading: boolean,
    deriveDisabled: boolean,
    deriveText: string,
    nextBtnDisabled: boolean,
    // 导出按钮数据状态
    current: number,              // 当前步骤数
    modalOpen: boolean,           // 窗口可视
    templateLoading: boolean,     // 下载模板loading
    leadNextLoading: boolean,     // 下一步loading
    successNum: number,           // 成功记录条数
    errorNum: number,             // 失败记录条数
    uploadInfoLoading: boolean,   // 下载错误信息loading
    addLoading: boolean,          // 确认添加loading
    failKey: string | null,       // 下载失败文件的key
    successKey: string | null     // 成功的key
    importType: number
    templateObj?: {
        name: string
        url: string
    }
}

export default ({
    listType,
    orderDeliveryInfoId,
    detail
}: {
    listType?: 'secondDelivery',
    orderDeliveryInfoId?: string | number,
    detail?: any
}) => {
    const endListType = useMemo(() => {
        return listType === 'secondDelivery' ? listType : 'normalDelivery'
    }, [listType])
    const [form] = Form.useForm();
    const [countdown, setCountdown] = useLocalStorageState<number | undefined>('oms-erp-derive-countdown')
    const [resultModalConfig, setResultModalConfig] = useSetState<ModuleProps>({})
    const [btnState, setBtnState] = useSetState<BtnState>({
        // 导入按钮数据状态
        deriveLoading: false,
        deriveDisabled: false,
        deriveText: '导出ERP开单数据',
        nextBtnDisabled: true,
        // 导出按钮数据状态
        current: 0,                 // 当前步骤数
        modalOpen: false,           // 窗口可视
        templateLoading: false,     // 下载模板loading
        leadNextLoading: false,     // 下一步loading
        successNum: 0,              // 成功记录条数
        errorNum: 0,                // 失败记录条数
        uploadInfoLoading: false,   // 下载错误信息loading
        addLoading: false,          // 确认添加loading
        failKey: null,                // 下载失败文件的key
        successKey: null,              // 成功的key
        importType: 0,
        // 导入模板
        templateObj: void 0
    })
    const FormInlineUploadAdapter = (props: any) => {
        const form = Form.useFormInstance()
        const setValueByPath = (path: string | string[], value: any) => {
            form.setFieldValue(path, value)
        }
        const changeFileValue = (e: any) => {
            // e为null 设为true 否则为false
            setBtnState({ nextBtnDisabled: !e })
        }
        return (
            <InlineUploadSecond
                addons={{
                    dataPath: props.dataPath,
                    setValueByPath: setValueByPath,
                    changeFileValue: changeFileValue
                }}
                {...props}
            />
        )
    }
    const steps = [
        {
            title: '上传发货文件',
            content: (
                <div className={modules['index']}>
                    <div>
                        <div >
                            <Form
                                form={form}>
                                <Form.Item
                                    // rules={[{ required: true, message: '请上传文件' }]}
                                    name={'selfPickupFile'}
                                    label='发货文件'>
                                    <FormInlineUploadAdapter
                                        accept={'.xls'}
                                        singleMaxSize={50}
                                        dataPath={'selfPickupFile'}
                                        maxNum={1}
                                        multiple={true}
                                        upName={'上传附件'}
                                        singleDocumentMaxSize={50}
                                        allMaxSize={500}
                                    />
                                </Form.Item>
                            </Form>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                            <Button
                                style={{ padding: '4px 0 4px 15px' }}
                                loading={btnState.templateLoading}
                                type="link"
                                onClick={async () => {
                                    setBtnState({ templateLoading: true })
                                    await downloadFileFromUrl(btnState.templateObj?.url!, btnState.templateObj?.name)
                                    setBtnState({ templateLoading: false })
                                    message.success('下载成功')
                                }}>
                                点击下载模板文件进行填写
                            </Button>
                        </div>
                    </div>

                </div>
            ),
            footer: [
                <Button
                    key={1}
                    onClick={() => closeModal()}>
                    取消
                </Button>,
                <Button
                    disabled={btnState.nextBtnDisabled}
                    key={2}
                    type="primary"
                    loading={btnState.leadNextLoading}
                    onClick={async () => {
                        setBtnState({ leadNextLoading: true })
                        const formData = new FormData()
                        form.validateFields().then((params: any) => {
                            // console.log(params);
                            if (params?.selfPickupFile) {
                                formData.append('file', params.selfPickupFile?.[0]?.target?.files?.[0])
                                //TODO 根据导入选择的发货数据类型，调用不同接口
                                let fn = btnState.importType === 1 ? importBillingInfo : importShippedInfo
                                orderDeliveryInfoId && fn(orderDeliveryInfoId, formData)
                                    .then(({ data }: {
                                        data: {
                                            failNum: number
                                            successNum: number
                                            failKey: string
                                            successDataKey: string
                                        }
                                    }) => {
                                        message.success('导入成功')
                                        setBtnState({
                                            leadNextLoading: false,
                                            current: 1,
                                            errorNum: data?.failNum,
                                            successNum: data?.successNum,
                                            failKey: data?.failKey,
                                            successKey: data?.successDataKey
                                        })
                                    })
                                    .finally(() => {
                                        setBtnState({
                                            leadNextLoading: false
                                        })
                                    })
                            } else {
                                message.error('请上传文件')
                                setBtnState({ leadNextLoading: false })
                            }
                        }).catch(() => {
                            setBtnState({ leadNextLoading: false })
                        })
                    }}>
                    下一步
                </Button>
            ]
        },
        {
            title: '确认导入',
            content: (
                <div>
                    <div>共有 {btnState.successNum} 条记录待导入</div>
                    <div>共有 {btnState.errorNum} 条记录无法识别，
                        <Button
                            disabled={!btnState?.failKey}
                            style={{ padding: '4px 0px' }}
                            type="link"
                            loading={btnState.uploadInfoLoading}
                            onClick={async () => {
                                setBtnState({ uploadInfoLoading: true })
                                downloadImportShippedFailList({ failKey: btnState.failKey }).then(({ data }) => {
                                    message.success('下载成功')
                                    downloadFileFromStream(data, '错误说明.xlsx')
                                }).finally(() => {
                                    setBtnState({ uploadInfoLoading: false })
                                })

                            }}
                        >点击下载错误信息</Button>
                    </div>
                </div>
            ),
            footer: [
                <Button
                    key={1}
                    onClick={() => {
                        setBtnState({ current: 0 })
                    }}>
                    返回
                </Button>,
                <Button
                    disabled={!btnState?.successKey || btnState?.errorNum > 0}
                    key={2}
                    type="primary"
                    loading={btnState.addLoading}
                    onClick={() => {
                        setBtnState({ addLoading: true })
                        let fn = btnState.importType === 1 ? confirmImportBillingInfo : confirmImportShippedInfo
                        fn({
                            deliveryInfoId: orderDeliveryInfoId,
                            successKey: btnState.successKey
                        }).then(({ data }) => {
                            message.success('添加成功，稍后刷新页面更新数据')
                            setTimeout(() => {
                                location.reload()
                            }, 2000);

                        }).catch(err => {
                            if (err?.response?.data?.popupType == 2 || err?.popupType === 2) {
                                const modal = Modal.error({
                                    title: '导入失败',
                                    content: '单次文件可导入1000条数据，当前文件已超出最大导入数量，请核对',
                                    maskClosable: true,
                                    okText: '好的',
                                    cancelText: '取消',
                                    onCancel: () => {
                                        modal.destroy()
                                    },
                                    onOk: () => {
                                        modal.destroy()
                                    }
                                })
                            }
                        }).finally(() => {
                            closeModal()
                        })
                        // setTimeout(() => {
                        //     setBtnState({ addLoading: false, modalOpen: false })
                        //     setResultModalConfig({
                        //         title: '操作失败',
                        //         open: true,
                        //         closeButtonProps: { show: false },
                        //         contTxt: {
                        //             title: '导入发货数据',
                        //             txt: '以下商品的发货数量已超出商品数量',
                        //             warn: '操作失败，请检查！',
                        //             columns: [
                        //                 {
                        //                     title: '设备单号',
                        //                     dataIndex: 'equipmentTrackingNumber'
                        //                 },
                        //                 {
                        //                     title: '数量',
                        //                     dataIndex: 'number'
                        //                 }
                        //             ],
                        //             list: [
                        //                 {
                        //                     id: 1,
                        //                     equipmentTrackingNumber: '111',
                        //                     number: '1'
                        //                 },
                        //                 {
                        //                     equipmentTrackingNumber: '22222',
                        //                     number: '2'
                        //                 },
                        //             ]
                        //         }
                        //     })
                        // }, 1000);
                    }}>

                    确认添加
                </Button>
            ]
        },
    ]
    // 更新倒计时
    const getderiveTime = (time: number) => {
        setCountdown(time)
        const times = setInterval(() => {
            if (time && time > 1) {
                time -= 1
                setCountdown(time)
                setBtnState({
                    deriveLoading: false,
                    deriveDisabled: true,
                    deriveText: `导出ERP开单数据（${time}）`
                })
            } else {
                setBtnState({
                    deriveLoading: false,
                    deriveDisabled: false,
                    deriveText: `导出ERP开单数据`
                })
                setCountdown(void 0)
                clearInterval(times)
            }
        }, 1000)
    }
    // 导出开单数据
    const deriveData = () => {
        if (orderDeliveryInfoId) {
            setBtnState({
                deriveLoading: true,
                deriveDisabled: true,
                deriveText: '导出中'
            })
            orderDeliveryErpExport(orderDeliveryInfoId).then(({ data }) => {
                getderiveTime(60)
                setTimeout(() => {
                    downloadFileFromStream(data, `ERP开单数据_${detail?.code}.xlsx`)
                    message.success('导出成功')
                }, 1000);

            }).catch((e) => {
                console.log(e)
                setBtnState({
                    deriveLoading: false,
                    deriveDisabled: false,
                    deriveText: '导出ERP开单数据'
                })
            })
        } else {
            message.error('缺少发货单明细id')
        }
    }

    // 设置默认值
    const setDefault = () => {
        setBtnState(
            {
                // 导入按钮数据状态
                deriveLoading: false,
                deriveDisabled: false,
                deriveText: '导出ERP开单数据',
                // 导出按钮数据状态
                current: 0,                 // 当前步骤数
                modalOpen: false,           // 窗口可视
                templateLoading: false,     // 下载模板loading
                leadNextLoading: false,     // 下一步loading
                successNum: 0,              // 成功记录条数
                errorNum: 0,                // 失败记录条数
                uploadInfoLoading: false,   // 下载错误信息loading
                addLoading: false,          // 确认添加loading
                failKey: null,              // 下载失败文件的key
                successKey: null            // 成功的key
            }
        )
    }

    // 关闭弹窗
    const closeModal = () => {
        form.resetFields()
        setDefault()
    }
    // 导入开单结果数据
    const importOpenResult = useMemoizedFn(() => {
        setBtnState({
            modalOpen: true,
            importType: 1,
            current: 0,
            templateObj: {
                name: '盾安发货函模板文件.xls',
                url: 'https://yxythpt.oss-cn-shenzhen.aliyuncs.com/2024-09-09/ea6e5b919f0f4739a512465e632d8dcf.盾安发货函模板文件.xls'
            }
        })
    })
    // 导入发运信息
    const importSendData = useMemoizedFn(() => {
        setBtnState({
            modalOpen: true,
            current: 0,
            importType: 2,
            templateObj: {
                name: '盾安发货函模板文件.xls',
                url: 'https://yxythpt.oss-cn-shenzhen.aliyuncs.com/2024-09-09/ea6e5b919f0f4739a512465e632d8dcf.盾安发货函模板文件.xls'
            }
        })
    })
    const items: MenuProps['items'] = [
        {
            key: 'import-open-file',
            label: (
                <span onClick={importOpenResult}>
                    导入开单结果数据
                </span>
            ),
        },
        {
            key: 'lead',
            label: (
                <span onClick={importSendData}>
                    导入发运信息
                </span>
            ),
        }
    ]
    // 操作按钮
    const templeBtn = useMemo(() => {
        return (
            <>
                {
                    getBtnJurisdiction(`${DELIVERY_PERMISSION_URL?.[endListType]}/derive`) &&
                    <Button
                        style={{ marginRight: '8px' }}
                        disabled={btnState.deriveDisabled}
                        type="primary"
                        loading={btnState.deriveLoading}
                        onClick={() => deriveData()}>
                        {btnState.deriveText}
                    </Button>
                }
                {
                    (getBtnJurisdiction(`${DELIVERY_PERMISSION_URL?.[endListType]}/lead`) || getBtnJurisdiction(`${DELIVERY_PERMISSION_URL?.[endListType]}/import-open-file`)) &&
                    <Dropdown menu={{ items: items?.filter(v => getBtnJurisdiction(`${DELIVERY_PERMISSION_URL?.[endListType]}/${v?.key}`)) }} placement="bottomLeft">
                        <Button
                            type="primary">
                            导入发货数据
                        </Button>
                    </Dropdown>

                }
            </>
        )
    }, [DELIVERY_PERMISSION_URL, endListType])
    useEffect(() => {
        if (countdown) {
            getderiveTime(countdown)
        }
    }, [])
    return (
        <div>
            {templeBtn}
            <Modal
                onCancel={() => closeModal()}
                title={btnState.importType == 1 ? '导入开单结果数据' : '导入发运信息'}
                open={btnState.modalOpen}
                footer={steps[btnState.current].footer}
            >
                <div style={{ padding: '20px 90px' }}>
                    <Steps
                        labelPlacement="vertical"
                        size="small"
                        current={btnState.current}
                        items={steps}></Steps>
                    <div style={{ marginTop: '30px' }}>
                        {steps[btnState.current].content}
                    </div>
                </div>
            </Modal>
            <ResultModal
                {...resultModalConfig}
                onOk={() => {
                    setResultModalConfig({ open: false })
                }}
            ></ResultModal>
        </div>
    )
}