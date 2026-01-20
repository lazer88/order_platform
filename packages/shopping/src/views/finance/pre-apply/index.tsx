import TableRender, { TableRefProps } from "@/components/table-render"
import { useBoolean } from "@/hooks"
import { Button, Dropdown, message } from "@shared/deps/antd"
import { useRef, useState } from "@shared/deps/react"
import { preApplyTableColumn, formInputList } from '@shared/src/views/pre-apply/config'
import { ITableItem } from '@shared/src/views/pre-apply/interface'
import { useNavigate } from "react-router-dom"
import { downloadFileFromStream } from "@/utils/common"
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
import Template from "@/components/template"
import { drawerStateType, modalDataType } from "./components/interface"
import ExtensionDrawer from "./components/extension-drawer"
import { dict } from "./config"
import OperateModal from "./components/operate-modal"
import { ModalTypeEnum } from "./components/const"
import ImportModal from "./components/import-modal"

export default () => {
    const navigate: any = useNavigate()
    const formTable = useRef<TableRefProps>(null)
    const [showUpload, { on: showUploadOn, off: showUploadOff }] = useBoolean()
    const [exportLoading, setExportLoading] = useState(false)
    const [selectedRowKeys, setSelectedRowKeys] = useState<number[]>([])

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

    const onCreate = () => {
        navigate(`${location.pathname}/create`)
    }
    const navigateToEdit = (record: ITableItem) => {
        navigate(`${location.pathname}/edit`, { state: { id: record.id, status: record.status, type: 'edit' } })
    }
    const navigateToView = (record: ITableItem) => {
        navigate(`${location.pathname}/view`, { state: { id: record.id, status: record.status } })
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
            func: (id: number, record: ITableItem) => navigateToEdit(record)
        },
        approval: {
            title: '审批',
            permission: 'approval',
            func: (id: number, record: ITableItem) => navigateToEdit(record)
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
            permission: 'appplyDelay',
            func: (id: number, record: ITableItem) => {
                setExtensionDrawerState({
                    type: '',
                    open: true,
                    sceneType: record.sceneType,
                    id: record.id,
                    time: record.endTime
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
                message.error(`导出发生错误、请联系管理员`)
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
                const { page, size, ...rest } = getParams?.() || {}
                const params =
                    type === EXPORT_TYPE.PART
                        ? { exportType: type, ids: selectedRowKeys }
                        : { exportType: type, ...rest }
                getExportFile(params)
            } catch (err) {
                message.error(`导出发生错误、请联系管理员`)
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
            children: "新建",
            onClick: () => onCreate()
        },
        <Template src={`${location.pathname}/apply-delay`} open={selectedRowKeys?.length >= 1}>
            <Button onClick={() => handleApplyDelay()} type="primary">
                批量申请延期
            </Button>
        </Template>,
        {
            type: 'primary',
            src: `${location.pathname}/create`,
            children: "导入",
            onClick: () => showUploadOn()
        },
        {
            src: `${location.pathname}/create`,
            type: 'html',
            children: (
                <Dropdown menu={{ items: items() }}>
                    <Button type="primary" loading={exportLoading ?? false}>
                        导出
                    </Button>
                </Dropdown>
            )
        }
    ]
    // 新增

    const onRequest = (values: any) => {
        return new Promise<{ records: Partial<ITableItem>[]; total: number }>((resolve, reject) => {
            const { createdTime, ...rest } = values
            const [timeStart, timeEnd] = createdTime ?? []
            const params = {
                ...rest,
                createdTimeFrom: timeStart ? +new Date(timeStart + ' 00:00:00') : null,
                createdTimeEnd: timeEnd ? +new Date(timeEnd + '  23:59:59') : null,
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
        onChange: (keys: any[]) => {
            setSelectedRowKeys(keys as number[])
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
                scroll={{ x: 2000 }}
                onRequest={onRequest}
                rowSelection={rowSelection}
                onQueryChange={() => setSelectedRowKeys([])}
                alert={
                    <div style={{
                        width: '100%',
                        backgroundColor: '#ffe1e4',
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
                onSuccess={() => {
                    showUploadOff()
                    formTable?.current?.tableInit()
                }}
                dict={dict}
            />
            {/* 申请延期 */}
            <ExtensionDrawer
                dict={dict}
                drawerState={extensionDrawerState}
                setDrawerState={setExtensionDrawerState}
                onClose={() => {
                    setExtensionDrawerState({ type: '', open: false, loading: false, submitLoading: false })
                }}
            />
            <OperateModal
                {...modalData}
                onClose={() => setModalData({ visible: false })}
                delSelect={delPreApply}
                cancelPreApply={cancelPreApplyFn}
                submit={submitPreApplyFn}
            />
        </>
    )
}
