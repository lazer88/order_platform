import TableRender, { TableRefProps } from "@/components/table-render"
import { useBoolean } from "@/hooks"
import { Button, Dropdown, message } from "@shared/deps/antd"
import { useRef, useState } from "@shared/deps/react"
import { preApplyTableColumn, formInputList } from '@shared/src/views/pre-apply/config'
import { ITableItem } from '@shared/src/views/pre-apply/interface'
import { useNavigate } from "react-router-dom"
import { downloadFileFromStream, getBtnJurisdiction } from "@/utils/common"
import {
    getTableInfo,
} from "@/api/finance/pre-apply"
import {
    cancelPreApply,
    deletePreApply,
    financeForecastQuotationExport,
    submitPreApply
} from "@/api/finance/apply-extension"
import warningIcon from '@/assets/images/icons/warning.png'
import { useDebounceFn, useMemoizedFn, useSetState } from "@shared/deps/ahooks"
import { EXPORT_TYPE, EXPORT_TYPE_MAP } from "../invoicing/config"
import { drawerStateType, modalDataType } from "./components/interface"
import ExtensionDrawer from "./components/extension-drawer"
import { dict } from "./config"
import OperateModal from "./components/operate-modal"
import { ModalTypeEnum } from "./components/const"
import ImportModal from "./components/import-modal"
import { extensionModalType } from "./interface"
import BatchExtensionModal from "./components/batch-extesion-modal"
import { getReceiverCompanyName } from "@/api/finance/price-apply"
import Progress from "@/views/approval/components/progress"
import { useSelector } from "react-redux"
import { StoreState } from "@/store"
import dayjs from "dayjs"
import Template from "@/components/template"

// interface StateModal extends ConfirmProps {
//     actionName: string
//     id: number
// }

export default () => {
    const navigate: any = useNavigate()
    const formTable = useRef<TableRefProps>(null)
    const { user } = useSelector((store: StoreState) => store.counter)
    const [showUpload, { on: showUploadOn, off: showUploadOff }] = useBoolean()
    const [exportLoading, setExportLoading] = useState(false)
    const [selectedRowKeys, setSelectedRowKeys] = useState<number[]>([])
    const [selectedRows, setSelectedRows] = useState<any[]>([])
    const [progressState, setProgressState] = useSetState({
        open: false,
        showProgressName: false,
        processInstanceId: ''
    })
    const [extensionDrawerState, setExtensionDrawerState] = useSetState<drawerStateType>({
        id: 0,
        type: '',
        open: false,
        loading: false,
        submitLoading: false
    })

    const [modalData, setModalData] = useSetState<modalDataType>({
        visible: false,
        operateType: '',
        id: 0,
        failData: { title: '编辑保存失败', msg: '此预报单已不存在', warningMsg: '保存失败，请检查！' }
    })

    // 批量操作-延期申请
    const [extensionModal, setExtensionModal] = useSetState<extensionModalType>({
        showBtn: false,
        visible: false,
        priceIdList: []
    })

    const onCreate = () => {
        if (user.outletsId == 1) {
            navigate(`${location.pathname}/create`, { state: { type: 'create', name: user.outletsName, } })
        } else {
            getReceiverCompanyName().then(({ data }) => {
                if (data.id) {
                    navigate(`${location.pathname}/create`, { state: { type: 'create', name: data.name, receiverOutletsId: data.id } })
                } else {
                    message.error('不存在受理方，无法新增！')
                }
            })
        }
    }
    const navigateToEdit = (record: ITableItem) => {
        navigate(`${location.pathname}/edit`, { state: { id: record.id, status: record.status, type: 'edit' } })
    }
    const navigateToView = (record: ITableItem) => {
        navigate(`${location.pathname}/view`, { state: { id: record.id, status: record.status, type: 'view' } })
    }
    const navigateToApproval = (record: ITableItem) => {
        // navigate(`${location.pathname}/approval`, { state: { id: 10, processInstanceId: '0ee8c435-f699-11f0-8d14-4a8eac225e75', type: 'approval' } })
        navigate(`${location.pathname}/approval`, { state: { id: record.id, processInstanceId: record?.processInstanceId, type: 'approval' } })
    }

    const handleDel = (id: number) => {
        setModalData({ id: id, visible: true, operateType: ModalTypeEnum.DELETE })
    }
    const createActionRenderer = {
        view: {
            title: '查看',
            permission: 'view',
            func: (id: number, record: ITableItem) => navigateToView(record)
        },
        edit: {
            title: '编辑',
            permission: 'edit',
            func: (id: number, record: ITableItem) => navigateToEdit(record)
        },
        del: {
            title: '删除',
            permission: 'delete',
            func: (id: number, record: ITableItem) => handleDel(id)
        },
        progress: {
            title: '审批进度',
            permission: 'progress',
            func: (id: number, record: ITableItem) => {
                if (record?.processInstanceId) {
                    setProgressState({ open: true, showProgressName: false, processInstanceId: record?.processInstanceId })
                } else {
                    message.error('当前单据没有审批流')
                }
            }
        },
        approval: {
            title: '审批单',
            permission: 'approval',
            func: (id: number, record: ITableItem) => navigateToApproval(record)
        },
        cancel: {
            title: '取消',
            permission: 'cancel',
            func: (id: number, record: ITableItem) => setModalData({
                id,
                visible: true,
                operateType: ModalTypeEnum.PRICE_CANCEL
            })
        },
        submit: {
            title: '提交',
            permission: 'submit',
            func: (id: number, record: ITableItem) => setModalData({
                id,
                visible: true,
                operateType: ModalTypeEnum.SUBMIT
            })
        },
        appplyDelay: {
            title: '申请延期',
            permission: 'apply-delay',
            func: (id: number, record: ITableItem) => {
                setExtensionDrawerState({
                    type: '',
                    open: true,
                    sceneType: record.sceneType,
                    id: record.id,
                    time: record.endTime ? dayjs(record.endTime).format('YYYY-MM-DD HH:mm:ss') : ''
                })
            }
        },
        applyChange: {
            title: '申请变更',
            permission: 'apply-change',
            func: (id: number, record: ITableItem) => {
                navigate(`${location.pathname}/apply-change`, {
                    state: {
                        id
                    }
                })
            }
        }
    };

    const getExportFile = useMemoizedFn((params: object) => {
        setExportLoading(true)
        financeForecastQuotationExport(params)
            .then((res: any) => {
                const { data, headers } = res
                const name =
                    decodeURIComponent(headers?.['content-disposition'] ?? '').replaceAll('attachment; filename=', '') ||
                    `预报申请单-导出.xlsx`
                downloadFileFromStream(data, name)
            })
            .catch(() => {
                // message.error(`导出发生错误、请联系管理员`)
            })
            .finally(() => {
                setTimeout(() => {
                    setExportLoading(false)
                }, 1500)
            })
    })
    const items = () => [
        {
            label: EXPORT_TYPE_MAP[EXPORT_TYPE.PART],
            key: 'item-1',
            onClick: () =>
                selectedRowKeys?.length >= 1 ? !exportLoading && onExport(EXPORT_TYPE.PART) : message.error('请选择需导出数据')
        }, // 菜单项务必填写 key
        {
            label: EXPORT_TYPE_MAP[EXPORT_TYPE.ALL],
            key: 'item-2', onClick: () => {
                !exportLoading && onExport(EXPORT_TYPE.ALL)
            }
        }
    ]
    const { run: onExport } = useDebounceFn(
        (type) => {
            try {
                const { getParams } = formTable?.current ?? {}
                const { page, size, applyTime, endTime, startTime, ...rest } = getParams?.() || {}
                const [timeStart, timeEnd] = startTime ?? []
                const params =
                    type === EXPORT_TYPE.PART
                        ? { exportType: type, forecastQuotationIdList: selectedRowKeys }
                        : {
                            exportType: type, ...rest, applicationTimeFrom: applyTime ? +new Date(applyTime[0] + ' 00:00:00') : null,
                            applicationTimeEnd: applyTime ? +new Date(applyTime[1] + ' 23:59:59') : null,
                            endTimeFrom: endTime ? +new Date(endTime[0] + ' 00:00:00') : null,
                            endTimeEnd: endTime ? +new Date(endTime[1] + ' 23:59:59') : null,
                            startTimeFrom: timeStart ? +new Date(timeStart + ' 00:00:00') : null,
                            startTimeEnd: timeEnd ? +new Date(timeEnd + '  23:59:59') : null
                        }
                getExportFile(params)
            } catch (err) {
                // message.error(`导出发生错误、请联系管理员`)
            }

        },
        {
            trailing: true,
            wait: 800
        }
    )

    const handleApplyDelay = () => {
        navigate(`${location.pathname}/apply-delay`, {
            state: {
                ids: selectedRowKeys
            }
        })
    }

    const actions = [
        {
            type: 'primary',
            src: `${location.pathname}/create`,
            children: "新增",
            onClick: () => onCreate()
        },
        extensionModal.showBtn && selectedRowKeys.length > 0 ? (
            <Template src={`${location.pathname}/apply-delay`} type="btn" >
                <Button onClick={() => {
                    if (selectedRowKeys.length > 20) {
                        setModalData({
                            visible: true,
                            operateType: ModalTypeEnum.OPERATE_FAIL_TABLE,
                            failData: {
                                type: '操作',
                                title: '批量申请延期',
                                msg: '一次最多可批量操作20条',
                                warningMsg: '操作失败，请检查!'
                            }
                        })
                    } else {
                        setExtensionModal({ visible: true })
                    }
                }} type="primary">
                    批量申请延期
                </Button>
            </Template>
        ) : null,
        {
            type: 'primary',
            src: `${location.pathname}/create`,
            children: "导入",
            onClick: () => showUploadOn()
        },
        {
            src: `${location.pathname}/export`,
            type: 'html',
            children: (
                <Dropdown menu={{ items: items() }}>
                    <Button type="primary" loading={exportLoading ?? false}>
                        导出
                    </Button>
                </Dropdown>
            )
        }
    ].filter(Boolean)
    // 新增

    const onRequest = (values: any) => {
        return new Promise<{ records: Partial<ITableItem>[]; total: number }>((resolve, reject) => {
            const { startTime, applyTime, endTime, ...rest } = values
            const [timeStart, timeEnd] = startTime ?? []
            const params = {
                ...rest,
                applicationTimeFrom: applyTime ? +new Date(applyTime[0] + ' 00:00:00') : null,
                applicationTimeEnd: applyTime ? +new Date(applyTime[1] + ' 23:59:59') : null,
                endTimeFrom: endTime ? +new Date(endTime[0] + ' 00:00:00') : null,
                endTimeEnd: endTime ? +new Date(endTime[1] + ' 23:59:59') : null,
                startTimeFrom: timeStart ? +new Date(timeStart + ' 00:00:00') : null,
                startTimeEnd: timeEnd ? +new Date(timeEnd + '  23:59:59') : null
            }
            getTableInfo(params)
                .then(({ data }) => {
                    resolve(data)
                })
                .catch(reject)
        })
    }

    const onClose = useMemoizedFn(() => {
        setModalData({ visible: false, loading: false })
    })

    const delPreApply = useMemoizedFn(() => {
        deletePreApply(modalData.id)
            .then(res => {
                onClose()
                message.success('删除申请单成功')
                formTable?.current?.tableInit()
            })
            .catch(({ code, msg }) => {
                if (msg) {
                    setModalData({
                        visible: true,
                        loading: false,
                        operateType: ModalTypeEnum.OPERATE_FAIL,
                        failData: {
                            title: '删除失败',
                            msg: code === 'G2669' ? '此预报申请单已删除' : msg,
                            warningMsg: code === 'G2669' ? '不可重复删除，请检查!' : '删除失败，请检查!'
                        }
                    })
                } else {
                    setModalData({ loading: false })
                }
            })
    })

    const cancelPreApplyFn = useMemoizedFn(() => {
        setModalData({ loading: true })
        cancelPreApply(modalData.id)
            .then(({ data }) => {
                message.success('取消预报单成功')
                formTable?.current?.tableInit()
                onClose()
            })
            .catch(err => {
                if (err.popupType === 2) {
                    setModalData({
                        visible: true,
                        loading: false,
                        operateType: ModalTypeEnum.OPERATE_FAIL_TABLE,
                        failData: {
                            type: '操作',
                            title: '取消预报申请',
                            msg: err?.msg || err.response?.data?.msg
                        }
                    })
                } else {
                    setModalData({ loading: false })
                }
            })
    })

    const submitPreApplyFn = useMemoizedFn(() => {
        setModalData({ loading: true })
        submitPreApply(modalData.id)
            .then(res => {
                onClose()
                message.success('提交预报单成功')
                formTable?.current?.tableInit()
            })
            .catch(({ code, msg, data }) => {
                if (msg) {
                    onClose()
                    setModalData({
                        visible: true,
                        operateType: ModalTypeEnum.OPERATE_FAIL_TABLE,
                        loading: false,
                        failData: {
                            title: '提交预报申请',
                            type: '操作',
                            msg: msg,
                            warningMsg: '',
                            table:
                                code === 'G2664'
                                    ? data?.map((i: any, index: number) => {
                                        return { ...i, id: index }
                                    })
                                    : ''
                        }
                    })
                } else {
                    setModalData({ loading: false })
                }
            })
    })

    const rowSelection = {
        selectedRowKeys,
        preserveSelectedRowKeys: true,
        onChange: (keys: any[], rows: any[]) => {
            let show = true
            const priceIdList: number[] = []
            rows?.map((i: { isExtendable: number; id: number }) => {
                if (i.isExtendable !== 1 || !getBtnJurisdiction(`/finance/pre-apply/apply-delay`)) {
                    show = false
                }
                priceIdList.push(i.id)
            })
            setExtensionModal({
                showBtn: show,
                priceIdList
            })
            setSelectedRowKeys(keys as number[])
            setSelectedRows(rows)
        }
    }

    return (
        <>
            <TableRender
                ref={formTable}
                query={{ properties: formInputList(false) }}
                actions={actions}
                rowKey="id"
                columns={preApplyTableColumn('shopping', createActionRenderer)}
                scroll={{ x: 3200 }}
                onRequest={onRequest}
                rowSelection={rowSelection}
                onQueryChange={() => {
                    setSelectedRowKeys([])
                    setSelectedRows([])
                }}
                alert={
                    <div style={{
                        width: '100%',
                        backgroundColor: '#ffe1e4',
                        color: '#ff5f67',
                        padding: '4px 10px'
                    }}>
                        <img
                            src={warningIcon}
                            style={{ marginRight: '5px', marginBottom: '2px' }}
                            height={14}
                            width={14}
                        />
                        <span>
                            {
                                '注意：延期申请请在每月1-3号提交，遇周末或节假日可后延两天提交，超过时间提交则会顺延至下月处理，特殊情况请与总部联系。'
                            }
                        </span>
                    </div>
                }
            />
            <ImportModal
                visible={showUpload}
                hasTip={true}
                onClose={() => showUploadOff()}
                stepsTitle={['上传文件', '导入文件']}
                title={'导入预报申请单'}
                uploadConfig={{
                    accept: '.xlsx',
                    postName: 'file',
                    max: 1,
                    maxFileSize: 1024 * 1024
                }}
                confirmUpload={() => { }}
                onSuccess={(res: any) => {
                    showUploadOff()
                    // formTable?.current?.tableInit()
                    if (user.outletsId == 1) {
                        navigate(`${location.pathname}/create`, { state: { type: 'import', name: user.outletsName, data: res } })
                    } else {
                        getReceiverCompanyName().then(({ data }) => {
                            if (data.id) {
                                navigate(`${location.pathname}/create`, { state: { type: 'import', name: data.name, receiverOutletsId: data.id, data: res } })
                            } else {
                                message.error('不存在受理方，无法新增！')
                            }
                        })
                    }
                }}
                dict={dict}
            />
            {/* 申请延期 */}
            <ExtensionDrawer
                drawerState={extensionDrawerState}
                setDrawerState={setExtensionDrawerState}
                onClose={() => {
                    setExtensionDrawerState({ type: '', open: false, loading: false, submitLoading: false })
                }}
            />
            <BatchExtensionModal
                {...extensionModal}
                onClose={() => {
                    setExtensionModal({ visible: false })
                }}
                priceList={selectedRows}
                num={selectedRows.length}
            />
            <OperateModal
                {...modalData}
                onClose={() => setModalData({ visible: false })}
                delSelect={delPreApply}
                cancelPreApply={cancelPreApplyFn}
                submit={submitPreApplyFn}
            />
            {progressState?.open && (
                <Progress
                    {...progressState}
                    onClose={() => {
                        setProgressState({ open: false })
                    }}
                ></Progress>
            )}
        </>
    )
}
