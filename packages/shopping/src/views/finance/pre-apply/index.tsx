import { delHvac, getHvacList } from "@/api/consult/hvac"
import TableRender, { TableRefProps } from "@/components/table-render"
import { useBoolean } from "@/hooks"
import { Button, Dropdown } from "@shared/deps/antd"
import { useRef, useState } from "@shared/deps/react"
import { preApplyTableColumn, formInputList } from '@shared/src/views/pre-apply/config'
import {  ITableItem } from '@shared/src/views/pre-apply/interface'
import { useNavigate } from "react-router-dom"
import ConfirmModal, { ConfirmProps } from '@/components/confirm-modal'
import { message } from "antd/lib"
import { getTableInfo } from "@/api/finance/pre-apply"
import warningIcon from '@/assets/images/icons/warning.png'
import { useDebounceFn, useSetState } from "@shared/deps/ahooks"
import { EXPORT_TYPE, EXPORT_TYPE_MAP } from "../invoicing/config"

interface StateModal extends ConfirmProps {
    actionName: string
    id: number
}

export default () => {
    const navigate: any = useNavigate()
    const formTable = useRef<TableRefProps>(null)
    const [open, modal] = useBoolean(false)
    const [state, setState] = useState({ id: 0 })
    const [stateModal, setStateModal] = useSetState<StateModal>({ visible: false, actionName: '', title: '', id: 0 })
    const [exportLoading, setExportLoading]= useState(false)
    const [selectedRowKeys, setSelectedRowKeys] = useState<number[]>([])
    const onCreate = () => {
        navigate(`${location.pathname}/create`)
    }
    const navigateToEdit = (record: ITableItem) => {
        navigate(`${location.pathname}/edit`, { state: { id: record.id, status: record.status, type: 'edit' } })
    }
    const navigateToView = (record: ITableItem) => {
        navigate(`${location.pathname}/view`, { state: { id: record.id, status: record.status, type: 'view' } })
    }
    const handleDel = (id: number) => {
        delHvac(id).then(res => {
            if (res.data) {
                message.success('删除成功')
                formTable.current?.tableInit()
            }
        })
    }
    const handleCancel = (id: number)=> {

    }
    const handleSubmit = (id:number, status:number) => {

    }
    const createActionRenderer =  {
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
                func: (id: number, record: ITableItem) => setStateModal({
                        ...actionConf(id, record.status)['cancel'],
                        visible: true,
                        id: id,
                        actionName: 'cancel',
                    })
        },
        submit: {
                title: '提交',
                permission: 'submit',
                func: (id: number, record: ITableItem) => handleCancel(id)
            }
    };
    	    const actionConf = (
                id: number,
                status: number,
            ): {
		[key: string]: {
			title: string
			description: string
            content: string
            formConfig?: any
            loading?: boolean
            footer?: any
            type?: "form" | "text" | "table" 
            errList?: JSX.Element
			warningMsg: string
			onConfirm?: Function
		}
	} => ({
		del: {
			title: '删除确认',
			description: '删除预报申请',
			content: '删除后，数据不可恢复',
            warningMsg: '请确认，是否继续？',
            type: 'text',
            footer: [{
						key: 'back',
						onClick: () => setStateModal({ visible: false }),
						ghost: true,
						type: 'primary',
						btnText: '取消'
					},
					{
						key: 'submit',
						ghost: true,
						danger: true,
						showLoading: true,
						onClick: () => handleDel(id),
						btnText: '删除'
					}],
		},
		submit: {
			title: '提交确认',
			description: '提交价格咨询单',
			content: '提交后不可修改',
            warningMsg: '请确认，是否继续？',
            type: 'text',
			onConfirm: () => handleSubmit(id, status)
        },
        cancel: {
			title: '取消确认',
            description: '取消预报申请',
            loading: false,
			content: '取消后，将永久不可操作，',
            warningMsg: '请确认，是否继续？',
            type: 'text',
            onConfirm: (e: any) => handleCancel(id),
            footer: [{
						key: 'back',
						onClick: () => setStateModal({ visible: false }),
						ghost: true,
						type: 'primary',
						btnText: '我再想想'
					},
					{
						key: 'submit',
						ghost: true,
						danger: true,
						showLoading: true,
						onClick: () => handleCancel(id),
						btnText: '确认取消'
					}],
        },
            })
        const items = () => [
        {
            label: EXPORT_TYPE_MAP[EXPORT_TYPE.PART],
            key: 'item-1',
            onClick: () =>
                selectedRowKeys?.length >= 1 ? !exportLoading && onExport(EXPORT_TYPE.PART): message.error('请选择需导出数据')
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
                console.log('0000')
                setExportLoading( true )
                const { getParams } = formTable?.current ?? {}
                const { applicationTime, page, size, ...rest } = getParams?.() || {}
                const [timeStart, timeEnd] = applicationTime ?? []
                const params = {
                    ...rest,
                    applicationTimeStart: timeStart ? new Date(timeStart) : void 0,
                    applicationTimeEnd: timeEnd ? new Date(timeEnd) : void 0
                }
                const param = {
                    exportType: type,
                    ...(type == 1
                        ? {
                            ids: selectedRowKeys
                        }
                        : {
                            pageQuery: params
                        })
                }
            //     OperationFactory.getApis(key)
            //         .exportPriceConsult(param)
            //         .then(res => {
            //             downloadFileFromStream(
            //                 res.data,
            //                 `价格咨询-(${getExportName(key)})-物料导出-${type == 1 ? '已选择' : '全部'}-${dayjs().format(
            //                     'YYYY-MM-DD-HHmm'
            //                 )}.xlsx`
            //             )
            //             setTimeout(() => {
            //                 setExportLoading({ [key]: false })
            //             }, 1500)
            //         })
            //         .finally(() => {
            //             setSelectedRowKeys({ [key]: [] })
            //             setExportLoading({ [key]: false })
            //         })
            } catch (err) {
                console.log(err)
                message.error(`导出发生错误、请联系管理员`)
                }
                
        },
        {
            trailing: true,
            wait: 800
        }
    )
    const actions = [
        {
            type: 'primary',
            src: `${location.pathname}/create`,
            children: "新建",
            onClick: () => onCreate()
        },
        {
            type: 'primary',
            src: `${location.pathname}/create`,
            children: "批量申请延期",
            onClick: () => onCreate()
        },
        {
            type: 'primary',
            src: `${location.pathname}/create`,
            children: "导入",
            onClick: () => onCreate()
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
                alert={
					<div style={{    width: '100%',
                        backgroundColor: '#ffe1e4',
                        padding: '4px 10px'}}>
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
            {stateModal.visible && <ConfirmModal {...stateModal} onCancel={() => setStateModal({ visible: false })} />}
        </>
    )
}