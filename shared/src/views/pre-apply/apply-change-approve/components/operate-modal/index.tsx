import ConfirmModal, { ConfirmProps } from '@/components/confirm-modal'
import { useEffect, useState, useMemo } from '@shared/deps/react'
import { Button, Input, Table, Select, Space, InputNumber, message } from '@shared/deps/antd'
import { menuBtnType, menuBtnFillType, ModalTypeEnum } from '../../const'
import modules from './index.module.scss'
import warningIcon from '@/assets/images/icons/warning.png'
import { excelRoundType, FailData } from '../../interface'
import { cx } from '@shared/deps'
import { getDictDetails } from '@/utils/common'
import { ObjectMapStructure } from '@/utils/dict.handler'
import { useSetState } from '@shared/deps/ahooks'
import { inputLimitedReg } from '@shared/src/utils/common'

interface Props {
    visible: boolean
    operateType: string
    onClose: Function
    failData?: FailData
    width?: number
    type?: string
    num?: number
    batchDel?: Function
    delSelect?: Function
    submit?: Function
    AddProduct?: Function
    getDisable?: Function
    getEnable?: Function
    getCancel?: Function
    cancelPreApply?: Function
    loading?: boolean
}
const dict = await getDictDetails(
    `finance_price_application_resource_category,finance_price_application_declaration_type`,
    false,
    ObjectMapStructure
)
const OperateModal = (props: Props) => {
    const { Option } = Select
    const { visible, operateType, onClose, failData, num, loading, delSelect, submit, AddProduct, getDisable, getEnable, cancelPreApply, batchDel } = props
    const [modalData, setModalData] = useState<Omit<ConfirmProps, 'visible'>>({
        title: '',
        description: ''
    })

    const [modalStatus, setModalStatus] = useSetState<excelRoundType>({
        selectValue: undefined,
        roundValue: undefined,
        roundType: undefined,
        roundSelectType: undefined,
        roundNumber: undefined
    })

    const [valueInputTextArea, setValueInputTextArea] = useState<{ value: string, error: string }>({
        value: '',
        error: ''
    })

    const tabColumns = [
        {
            title: '商品型号',
            dataIndex: 'model',
            render: (text: string) => text ? text : '--'
        },
        {
            title: '商品编号',
            dataIndex: 'code',
            render: (text: string) => text ? text : '--'
        },
        {
            title: '生产用编码',
            dataIndex: 'productionCode',
            render: (text: string) => text ? text : '--'
        },
        {
            title: '失败原因',
            dataIndex: 'reason',
        },
    ]

    const tabColumnCurtail = [
        {
            title: '商品型号',
            dataIndex: 'commodityModel',
            render: (text: string) => text ? text : '--'
        },
        {
            title: '商品编号',
            dataIndex: 'commodityCode',
            render: (text: string, record: any) => {
                return text ? text : '--'
            }
        },
        {
            title: '生产用编码',
            dataIndex: 'productionCode',
            render: (text: string) => text ? text : '--'
        },
    ]

    const init = () => {
        if (visible) {
            setModalStatus({
                selectValue: undefined,
                roundValue: undefined,
                roundType: undefined,
                roundSelectType: undefined,
                roundNumber: undefined
            })
        } else {
            setValueInputTextArea({ value: '', error: '' })
        }
    }

    const openModal = useMemo(() => {
        const cancleBth = (
            <Button onClick={() => onClose()} ghost type="primary">
                取消
            </Button>
        )
        const confirmBth = <Button type="primary" loading={loading} onClick={() => onClose()}>确定</Button>
        const modalOption: { [key: string]: Omit<ConfirmProps, 'visible'> } = {
            [ModalTypeEnum.SELECT]: {
                title: '选择确认',
                width: 360,
                description: (
                    <div>当前选择商品与已选商品产品线不一致，</div>
                ),
                warningMsg: '将覆盖已选商品，请确认，是否继续？',
                footer: [
                    <>
                        {cancleBth}
                        <Button
                            type="primary"
                            loading={loading}
                            onClick={() => {
                                AddProduct?.()
                            }}>
                            覆盖
                        </Button>
                    </>
                ]
            },
            [ModalTypeEnum.DELETE]: {
                title: '删除确认',
                width: 360,
                description: '删除预报申请',
                content: (
                    <div>删除后，数据不可恢复</div>
                ),
                warningMsg: '请确认，是否继续删除？',
                footer: [
                    <>
                        {cancleBth}
                        <Button
                            loading={loading}
                            style={{ borderColor: 'red', color: 'red' }}
                            onClick={() => {
                                delSelect?.()
                            }}>
                            删除
                        </Button>
                    </>
                ]
            },
            [ModalTypeEnum.BATCH_DEL]: {
                title: '批量-删除确认',
                num: num,
                width: 360,
                description: (
                    <div>删除后，数据不可恢复</div>
                ),
                warningMsg: '请确认，是否继续删除？',
                footer: [
                    <>
                        {cancleBth}
                        <Button
                            style={{ borderColor: 'red', color: 'red' }}
                            loading={loading}
                            onClick={() => {
                                delSelect?.()
                            }
                            }>批量删除</Button>
                    </>
                ]
            },
            [ModalTypeEnum.SUBMIT]: {
                title: '提交确认',
                num: num,
                width: 360,
                content: <>提交后不可修改</>,
                description: '预报申请',
                warningMsg: '请确认，是否继续提交？',
                footer: [
                    <>
                        {cancleBth}
                        <Button type="primary"
                            loading={loading}
                            onClick={() => {
                                submit?.()
                            }
                            }>提交</Button>
                    </>
                ]
            },
            [ModalTypeEnum.OPERATE_FAIL]: {
                title: `${failData?.title}`,
                width: failData?.table ? 720 : 360,
                description: (
                    <>
                        {
                            failData?.table ? <>
                                <div style={{ margin: '0' }} className={modules.warning}><div><img src={warningIcon} /><span>{`以下商品无法申请价格，${failData?.title.includes('新增') ? '新增' : failData?.title.includes('编辑') ? '保存' : failData?.title.includes('提交') ? '提交' : '操作'}失败，请检查。`}</span></div></div>
                                <Table
                                    columns={tabColumns}
                                    dataSource={failData.table}
                                    rowKey="commodityId"
                                    pagination={false}
                                >
                                </Table>
                            </>
                                :
                                <div>{failData?.msg}</div>
                        }
                    </>
                ),
                warningMsg: failData?.table ? '' : failData?.warningMsg,
                footer: [confirmBth]
            },
            [ModalTypeEnum.OPERATE_FAIL_TABLE]: {
                title: `${failData?.type}失败`,
                width: props.width ?? failData?.table ? 900 : 360,
                description: (
                    <>
                        <div style={{ fontWeight: 'bold' }}>{`${failData?.title}`}</div>
                        <div style={{ fontWeight: 'normal', paddingTop: '8px' }}>{failData?.msg}</div>
                    </>
                ),
                warningMsg: `${failData?.type}失败，请检查！`,
                footer: [confirmBth],
                type: 'table',
                tableContent: failData?.table ? <Table
                    columns={props.type === 'curtail' ? tabColumnCurtail : tabColumns}
                    dataSource={failData.table}
                    rowKey="id"
                    pagination={false}
                >
                </Table> : <></>
            },
            [ModalTypeEnum.REMOVE]: {
                title: '取消使用确认',
                width: 360,
                description: (
                    <div>取消使用后，数据不可恢复</div>
                ),
                warningMsg: '请确认，是否继续删除？',
                footer: [
                    <>
                        {cancleBth}
                        <Button type="primary"
                            loading={loading}
                            onClick={() => {
                                cancelPreApply?.()
                            }
                            }>取消使用</Button>
                    </>
                ]
            },
            [ModalTypeEnum.NEW_BATCH_DEL]: {
                title: `批量${failData?.title}`,
                num: num,
                width: ['declarationType', 'resourceCategory'].includes(props.type ?? '') ? 475 : 720,
                description: (
                    <>
                        <div style={{ marginBottom: '8px', fontWeight: 600, fontSize: '16px' }}>
                            <span>填写{!['declarationType', 'resourceCategory'].includes(props.type ?? '') ? `${props?.failData?.title === '调价' ? '调价' : '预估价'}运算公式` : menuBtnFillType?.[props.type ?? '']?.label}</span>
                        </div>
                        <div style={{ fontWeight: 500, fontSize: '14px' }}>
                            {!['declarationType', 'resourceCategory'].includes(props.type ?? '')
                                ? `已勾选商品将根据以下公式计算更新【${props?.failData?.title === '调价' ? '调整' : '预估'}单价】`
                                : `已勾选商品将填入/更新以下【${menuBtnFillType?.[props.type ?? '']?.label}】，`
                            }
                        </div>
                    </>
                ),
                warningMsg: <div style={{ display: 'inline-table' }}>
                    <div>请确认，是否继续？</div>
                    <div style={{ marginTop: '10px' }}>
                        {!['declarationType', 'resourceCategory'].includes(props.type ?? '')
                            ? <div>
                                <div className={modules['span_A']}>
                                    <span className={modules['spot_A']}>{`${props?.failData?.title === '调价' ? '调整' : '预估'}单价(元)=`}</span>
                                </div>
                                <Select
                                    style={{ width: '110px' }}
                                    options={[{ label: 'ROUND', value: 1 }, { label: 'ROUNDUP', value: 2 }]}
                                    value={modalStatus.roundType}
                                    placeholder={'请选择'}
                                    onChange={(val) => {
                                        setModalStatus({ roundType: val })
                                    }}
                                />
                                <span style={{ color: '#000' }}>（</span>
                                <Input style={{ maxWidth: 90 }} disabled value={`${menuBtnType?.[props.type ?? '']?.label || ''}`}></Input>
                                <Select
                                    style={{ width: 90 }}
                                    value={modalStatus.roundSelectType}
                                    placeholder={'请选择'}
                                    onChange={val => {
                                        setModalStatus({ roundSelectType: val })
                                    }}
                                >
                                    <Option value={1}>×</Option>
                                    <Option value={2}>÷</Option>
                                </Select>
                                <Input
                                    style={{ width: 110, verticalAlign: 'bottom' }}
                                    placeholder="请输入"
                                    addonAfter="%"
                                    value={modalStatus.roundValue}
                                    onChange={(e: any) => {
                                        setModalStatus({ roundValue: e.target.value.match(/^[0-9]{0,4}\.([0-9]{0,2})|^[0-9]{0,4}/)[0].replace(/^0\d/g, '') })
                                    }}
                                />
                                <span style={{ color: '#000' }}>，</span>
                                <InputNumber
                                    style={{ width: 75 }}
                                    value={modalStatus.roundNumber}
                                    placeholder={'请输入'}
                                    max={2}
                                    min={-3}
                                    onChange={(e: any) => {
                                        setModalStatus({ roundNumber: e })
                                    }}

                                ></InputNumber>
                                <span style={{ color: '#000' }}>）</span>
                                <div style={{ backgroundColor: '#fef1e8', marginTop: '16px', padding: '8px' }}>
                                    <span style={{ color: '#9d9d9d' }}>计算逻辑复核:</span>
                                    <span style={{ color: '#333333', marginLeft: '5px' }}>
                                        <span>{`${props?.failData?.title === '调价' ? '调整' : '预估'}单价(元)=`}</span>
                                        <span>{`${modalStatus.roundType === undefined ? '' : modalStatus.roundType === 1 ? 'ROUND' : 'ROUNDUP'}`}</span>
                                        <span>
                                            {
                                                modalStatus.roundSelectType !== undefined && modalStatus.roundValue !== undefined && modalStatus.roundNumber !== undefined
                                                    ? ` (${menuBtnType?.[props.type ?? '']?.label || ''} ${modalStatus.roundSelectType === 1 ? '×' : '÷'}${modalStatus.roundValue?.length ? modalStatus.roundValue : '0'}% ，${modalStatus.roundNumber || 0})`
                                                    : ''
                                            }
                                        </span>
                                    </span>
                                </div>
                            </div>
                            : <div>
                                <div className={modules['span_A']}>
                                    <span className={modules['spot']}>{`${menuBtnFillType?.[props.type ?? '']?.label}`}</span>
                                </div>
                                <Select
                                    style={{ width: '200px', }}
                                    placeholder="请选择"
                                    options={props.type === 'declarationType'
                                        ? dict.map.finance_price_application_declaration_type
                                        : props.type === 'resourceCategory' ? dict.map.finance_price_application_resource_category : []}
                                    value={modalStatus.selectValue ?? undefined}
                                    onChange={(val) => {
                                        setModalStatus({ selectValue: val })
                                    }}
                                />
                            </div>
                        }

                    </div>

                </div>,
                footer: [
                    <Space size={16}>
                        {cancleBth}
                        {
                            <Button type='primary' loading={loading} onClick={() => {
                                if (['declarationType', 'resourceCategory'].includes(props.type ?? '')) {
                                    if (modalStatus.selectValue) {
                                        batchDel?.(modalStatus, failData?.title, props.type)
                                    } else {
                                        message.error('请选择填写值')
                                    }
                                } else {
                                    if (
                                        modalStatus.roundType
                                        && modalStatus.roundSelectType
                                        && (modalStatus.roundValue || modalStatus.roundValue === '0')
                                        && (modalStatus.roundNumber || modalStatus.roundNumber === 0)) {
                                        if (modalStatus.roundSelectType === 2 && Number(modalStatus.roundValue) === 0) {
                                            message.error('除数不能为0')
                                            return
                                        }
                                        batchDel?.(modalStatus, failData?.title, props.type)
                                    } else {
                                        message.error('请完成运算公式')
                                    }
                                }
                            }}>批量填入</Button>
                        }
                    </Space>
                ]
            },
            [ModalTypeEnum.NEW_OPERATE_FAIL_TABLE]: {
                title: '操作失败',
                width: 360,
                description: (
                    <div style={{}}>
                        <div>{failData?.title}</div>
                        <div style={{ fontWeight: 'normal', paddingTop: '8px' }}>{failData?.msg}</div>
                    </div>
                ),
                warningMsg: '操作失败，请检查！',
                footer: [confirmBth],
            },
            [ModalTypeEnum.APPLY_EXTENSION]: {
                title: `批量-提交`,
                num: num,
                width: 460,
                description: (
                    <>
                        <div style={{ marginBottom: '8px', fontWeight: 600, fontSize: '16px' }}>延期申请</div>
                        <div style={{ fontWeight: 500, fontSize: '14px' }}>已勾选价格申请单，将以以下原因发起延期申请</div>
                    </>
                ),
                warningMsg: <div style={{ display: 'inline-table' }}>
                    <div style={{ marginBottom: '10px' }}>请确认，是否继续？</div>
                    <div className={modules.extensionClass}>
                        <div className={modules.extensionClass_disF} style={{ margin: '24px 0 16px 0' }}>
                            <div className={modules.extensionClass_after_w}>延期时间(天)</div>
                            <span>60</span>
                        </div>
                        <div className={modules.extensionClass_disF}>
                            <div className={cx(modules.extensionClass_after, modules.extensionClass_spot)}>申请原因</div>
                            <Input.TextArea
                                style={{ width: '270px', }}
                                placeholder="请输入申请原因（800字符内）"
                                value={valueInputTextArea.value}
                                status={valueInputTextArea.error ? 'error' : undefined}
                                maxLength={800}
                                onChange={(e: any) => {
                                    let err = ''
                                    if (e.target.value && inputLimitedReg(7).test(e.target.value)) {
                                        err = '支持中英文、数字、特殊符号及标点符号'
                                    }
                                    // console.log("** ~~ err:", val)
                                    setValueInputTextArea({
                                        value: e.target.value,
                                        error: err ? err : e.target.value?.length === 0 ? '请输入申请原因' : ''
                                    })
                                }}
                            />
                        </div>
                        {
                            valueInputTextArea.error &&
                            <div style={{ marginLeft: '100px', color: '#ff4d4f' }}>{valueInputTextArea.error}</div>
                        }
                    </div>
                </div>,
                footer: [
                    <>
                        {cancleBth}
                        {
                            <Button
                                type='primary'
                                loading={loading}
                                onClick={() => {
                                    if (valueInputTextArea.value.length > 0 && valueInputTextArea.error.length === 0) {
                                        batchDel?.(valueInputTextArea)
                                    } else {
                                        setValueInputTextArea({
                                            value: valueInputTextArea.value,
                                            error: valueInputTextArea.error.length ? valueInputTextArea.error : '请输入申请原因'
                                        })
                                    }
                                }}>批量提交</Button>
                        }
                    </>
                ]
            },
            [ModalTypeEnum.RESULT]: {
                title: `${failData?.title}`,
                width: props.width ?? failData?.tableContent ? 900 : 360,
                description: (
                    <div style={{ position: 'relative', left: '-18px' }}>
                        <div style={{ fontWeight: 500 }}>成功 <span style={{ color: 'green' }}>{failData?.Successes ? failData.Successes : 0}</span> 条</div>
                        <div style={{ fontWeight: 500 }}>失败 <span style={{ color: 'red' }}>{failData?.Failures ? failData.Failures : 0}</span> 条</div>
                    </div>
                ),
                footer: [confirmBth],
                type: 'table',
                tableContent: failData?.tableContent
            },
            [ModalTypeEnum.CURRENT]: {
                title: `${failData?.title}`,
                width: 360,
                description: (
                    <>
                        <div style={{ marginBottom: '8px', fontWeight: 600, fontSize: '16px' }}>{failData?.descriptionTitle}</div>
                        <div style={{ fontWeight: 500, fontSize: '14px' }}>{failData?.msg}</div>
                    </>
                ),
                warningMsg: failData?.warningMsg,
                footer: [
                    <>
                        {failData?.cancelButtonProps?.show ? <Button onClick={() => onClose()} ghost type="primary">
                            {failData?.cancelButtonProps?.value ?? '取消'}
                        </Button> : null}
                        {failData?.okButtonProps?.show ? <Button
                            loading={loading}
                            type="primary"
                            onClick={() => {
                                submit?.()
                            }}>
                            {failData?.okButtonProps?.value ?? '确定'}
                        </Button> : null}
                    </>
                ]
            },
            [ModalTypeEnum.PRICE_CANCEL]: {
                title: '取消确认',
                width: 360,
                description: '取消预报申请',
                content: <>取消后，将永久不可操作</>,
                warningMsg: '请确认，是否继续？',
                footer: [
                    <>
                        <Button onClick={() => onClose()} ghost type="primary">
                            我再想想
                        </Button>
                        <Button
                            style={{ borderColor: '#FF5F67', color: '#FF5F67' }}
                            onClick={() => {
                                cancelPreApply?.()
                            }
                            }>确认取消</Button>
                    </>
                ]
            },
        }
        setModalData({ ...modalOption[operateType] })
    }, [operateType, valueInputTextArea, loading, modalStatus])

    useEffect(init, [visible])

    return (
        <div className={modules['price_apply_operate']}>
            <ConfirmModal visible={visible} {...modalData} onCancel={() => onClose()} />
        </div>
    )
}

export default OperateModal
