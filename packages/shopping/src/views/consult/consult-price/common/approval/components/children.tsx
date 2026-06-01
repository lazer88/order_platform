import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import TitleBar from '@/components/title-bar'
import { Descriptions, Form, Table, Tabs, Typography, message, Space, Input} from '@shared/deps/antd'
import { useState, useEffect, useContext, useRef } from '@shared/deps/react'

import OpptyInfo from '@shared/src/views/consult-price/components/oppty-info'
import { AContext } from '@/components/approval'
import { uncodedMaterialColumn ,approveUncodedConsultColumn, approveConsultColumn} from '@shared/src/views/consult-price/config'
import { PriceConsultCommodityItem, PriceConsultDetailHeader } from '@/interface/price-consult'
import { getDictDetails, inputLimitedReg, showStringByLength } from '@/utils/common'
import ExpandableTable, { IMaterialItem } from './expandable-table'
import { queryTaskFormFieldPermission } from '@/api/finance/price-apply'
import { useDebounceFn, useSetState } from '@shared/deps/ahooks'
import dayjs from '@shared/deps/dayjs'
import ResultModal, { IProps } from '@/components/result-modal'
import Record from '@shared/src/views/consult-price/components/record'
import { getReplyRecord, getTaskFieldsPermission } from '@/api/consult/price'
import { todoTaskType } from '@/views/finance/price-apply/components/interface'
import OperationFactory, { UncodedApi } from '../../../operationFactory'
import ConsultInfo from '@/views/consult/consult-price/common/create/components/consult-info'
import { FormInstance } from '@/components/form-render'
import useConfirmModal from '@/hooks/use-confirm-modal'
import AnswerSelect from '@/views/consult/consult-price/common/create/components/answer-select'
import { useSelector } from 'react-redux'
import { StoreState } from '@/store'
import TableConfig from '@/components/table-config'
const dict = await getDictDetails(
	'consult_order_price_status,consult_price_wbm_inquiry_type,consult_adjustment_type,oppty_project_type,oppty_cross_regional_approval_result,consult_order_price_stage,consult_price_apply_pricing_status,consult_price_material_type,oppty_participation_mode',
	undefined,
	undefined,
	true
)
interface PriceDetail extends PriceConsultDetailHeader {
	commodityList: PriceConsultCommodityItem[]
}
export default ({ onUpdateConfig, tabType }: any) => {
    const { state }: any = useLocation()
    const navigate = useNavigate()
    const [modal, ModalDOM] = useConfirmModal()
    const { user } = useSelector((store: StoreState) => store.counter)
    const tabName = state?.tabName || tabType
    const { taskId, toggle, onAsyncInit, onCancel, setApprovalState, getApprovalParams, processInstanceId, taskKey, taskName } =
		useContext(AContext)
    const [todoTask, setTodoTask] = useSetState<Partial<todoTaskType>>({})
	const { useForm } = Form
    const [form] = useForm()
    const formConsult = useRef<FormInstance>(null)
    const [data, setData] = useState<Partial <PriceDetail>>()
    const [editingKey, setEditingKey] = useState<React.Key | null>(null)
    const [tabs, setTabs] = useSetState<{
		expandedRowKeys: number[]
    }>({ expandedRowKeys: [] })
    const [edit, setEdit] = useState<boolean>(false)
    const [tips, setTips] = useState<string | undefined>()
	const [showResult, setShowResult] = useState(false)
	const [resultData, setResultData] = useState<Omit<IProps, 'visible' | 'onOk'>>({
		tableColumns: [],
		single: true
    })
    const typeApis = OperationFactory.getApis(tabName);
    const getConsultInfo = async (id: number) => {
        try {
            const res = await typeApis.getOrderConsultApprovalDetail(id)
            const commodityList = await getCommodityList()
            if (!res.data) setApprovalState?.({ taskName: '' })
            const [commodityStartItem] = commodityList ?? []
            const { materialDetailList: materialDetailListCopy, sourceType, isCustomize } = commodityStartItem ?? {}
            const materialDetailList = materialDetailListCopy
                ? materialDetailListCopy
                : void 0
            setTabs({ expandedRowKeys: [commodityList?.[0].id] })
            setData({
                ...res.data,
                ...res.data.projectInfo ?
                    {
                        opptyProjectName: res.data.projectInfo.opptyInfoName,
                        opptyProjectCode: res.data.projectInfo.projectCode,
                        opptyProjectAddress: res.data.projectInfo.opptyProjectAddressVOS?.map((name: any) => `${name?.provinceName ?? ''}${name?.cityName ?? ''}${name?.downtownName ?? ''}${name?.detailAdress ?? ''}`).join('、')
                    } : {},
                attachmentFile: res.data.attachmentFileName && [{ fileName: res.data.attachmentFileName, fileUrl: res.data.attachmentFileName, id: state.businessKey, name: res.data.attachmentFileName, }],
                commodityList: commodityList.map((i: any) => ({
                    ...i,
                    pricingFinishedDate: i.pricingFinishedDate ? dayjs(i.pricingFinishedDate) : undefined
                }))
            })
            form.setFieldsValue({
                materialDetailList
            })
            
            if (processInstanceId) {
                queryTaskFormFieldPermission({
                    processInstanceId,
                    taskKey
                })
                    .then(({ data }) => {
                        const { invisibleFieldTags, visibleFieldTags, editableFieldTags, uneditableFieldTags } = data
                            setTodoTask({
                                taskId,
                                visibleFieldTags,
                                invisibleFieldTags,
                                editableFieldTags,
                                uneditableFieldTags
                            })
                    })
            } else {
                onAsyncInit?.()
            }
        }
        catch (e) { 
            console.log('catch error')
        }
	}

	const getCommodityList = async () => {
		let res: any = {}
        res = await typeApis.approveCommodityList(state?.businessKey, {processInstanceId: state.processInstanceId,status:  state.status})
		return Promise.resolve(res.data)
	}
    useEffect(() => {
        state?.businessKey && getConsultInfo(state?.businessKey)
        return () => {
			setShowResult(false)
		}
    }, [state, processInstanceId])
    
    const onSubmit = (dataq: any) => {
        const fn = (data: any) => {
            setApprovalState?.({ submit: true })
            typeApis.approvePriceConsult(data).then(res => {
				if (res.data.result) {
					message.success('提交成功')
					onCancel?.()
				}
			}).catch((err) => {
                modal.open({
                    title: '操作失败',
                    onCancel: () => {
                        modal.close()
                    },
                    description: '审批价格咨询',
                    content: <div>{err?.response?.data?.msg}</div>,
                    warningMsg: '操作失败，请检查！',
                    footer: [
                        {
                            btnText: '确定',
                            type: 'primary',
                            onClick: () => {
                                modal.close()
                            }
                        }
                    ]
                })
                setApprovalState?.({ submit: false })
            })
        }
        if (edit || editingKey) {
            message.error('请先保存编辑项')
            return false
        } else {
            getApprovalParams?.().then(async (value) => {
			const { actionType } = value ?? {}
			const { materialDetailList, ...values } =
				actionType === 1 ? await form.validateFields() : form.getFieldsValue()
            const params = tabName == 'uncoded'?{
                actTaskHandleDTO: {
					...value,
					taskKey: taskKey,
                    taskName: taskName,
                },
                ...values,
                id: state.businessKey,
                processInstanceId: state.processInstanceId,
                taskKey,
                priceWbmItemId: dataq?.commodityList[0].id
            }: {
				actTaskHandleDTO: {
					...value,
					taskKey: taskKey,
                    taskName: taskName,
				},
                ...values,
                consultPriceId:state.businessKey,
				materialDetailList: !todoTask.uneditableFieldTags?.includes('materialDetailList')
					? materialDetailList
					: void 0
                }
                if(actionType === 1 && (params.warningMsg || params.materialDetailList?.filter((i: any) => i.warningMsg).length > 0)) {
                    modal.open({
                        title: '审批确认',
                        onCancel: () => { modal.close()},
                        description: '审批价格咨询',
                        content: <div>以下生产用编码已报废，</div>,
                        warningMsg: '请确认，是否继续？',
                        type: 'table',
                        tableContent:
                            <Table
                                columns={[{title: '序号',render: (_, record, index) => index+1 }, {title: '生产用编码',dataIndex: 'commodityProductionCode'}, {title:'型号/名称', dataIndex:'modelOrName'}]}
                                dataSource={
                                    params.warningMsg ? [{...params, commodityProductionCode: data?.commodityList?.[0].commodityProductionCode,modelOrName: data?.commodityList?.[0].model}].concat(params.materialDetailList?.filter((i: any) => i.warningMsg) ?? []):
                                    params.materialDetailList?.filter((i: any) => i.warningMsg)
                                }
                                pagination={false}
                        ></Table>,
                        footer: [{ btnText: '取消', onClick: () => { modal.close()}}, {btnText:'继续提交',type: 'primary', onClick: ()=> fn(params)}]
                    })
                } else {
			        fn(params)
                }
            })
        }
    }
    const getModelOrName = (item: IMaterialItem) => {
        if ([1, 2].includes(item.type)) return item.skuName || '--'
        if ([4, 5].includes(item.type)) return item.model || '--'
        return '--'
    }
    const onSetImport = (list: IMaterialItem[]) => {
        form.setFieldsValue({
			materialDetailList: []
        })
        const items: Partial<IMaterialItem>[] = list?.map(i => {
            const modelOrName = getModelOrName(i)
            return {
				type: i.type,
				commodityCode: i.commodityCode,
				commodityProductionCode: i.productionCode,
                modelOrName: modelOrName,
                signalCode: i.signalCode,
                warningMsg: i.warningMsg,
				unit: i.unit,
				qty: i.qty
			}
        })
        if (items.findIndex(i => i.type == 3) == -1) { items.unshift({ type: 3 }) }
        form.setFieldsValue({
            materialDetailList: items
        })
    }
    const saveConsult = () => {
        formConsult?.current?.validateFields().then(values => {
        const url = (typeApis as UncodedApi).editConsultInfo
            url({
                id: state?.businessKey, wbmPriceItemId: data?.wbmPriceItemId, ...values,
                processInstanceId: state.processInstanceId,
                taskKey,
                attachmentFile: values.attachmentFile?JSON.stringify(values.attachmentFile.map((o: any) => ({ fileName: o.name, fileUrl: o.src }))):''
             }).then(res => {
                getConsultInfo(state?.businessKey)
                setEdit(false)
            })

        })
    }
    const onSaveUncodedMaterial = (id: number) => {
        const values = form.getFieldsValue(uncodedMaterialColumn.map(o => o.dataIndex))
        const url = (typeApis as UncodedApi).editMaterialInfo
            url({ id: id, ...values,taskKey:taskKey, processInstanceId:state.processInstanceId }).then(res => {
                getConsultInfo(state?.businessKey)
            setEditingKey(null)
        })
    }
    useEffect(() => {
		const params = taskKey
			? {
					okButtonProps: {
						onClick: ()=>onSubmit(data)
					},
					cancelButtonProps: {
						value: undefined
					}
			  }
			: {
					okButtonProps: {
						onClick: ()=>onSubmit(data),
						show: false
					},
					cancelButtonProps: {
						value: '关闭'
					}
			  }
		onUpdateConfig?.(params)
	}, [taskKey, todoTask, data, edit, editingKey])

    useEffect(() => {
        let isMounted = true; // 组件挂载标志
        
        return () => {
            isMounted = false; // 卸载时标记
          };
    }, [processInstanceId])
    

    const handleApplyPrice = async () => {
        return new Promise<void>(resolve => {
            typeApis.applyApprovalPricing({
                id: state?.businessKey,
                processInstance: processInstanceId
            }).then(res => {
                if (res.data.resultFlag) {
                    message.success('申请核价成功')
                } else {
                    if (res.data?.failReasonMsgVOList?.length > 0) {
                        setResultData({
                            tableColumns: [
                                {
                                    title: '序号',
                                    render: (v: string, record: any, index: number) => index + 1
                                },
                                {
                                    title: '型号/名称',
                                    dataIndex: 'modelOrName',
                                    render: (v: string) => v || '--'
                                },
                                {
                                    title: '生产用编码',
                                    dataIndex: 'productionCode',
                                    render: (v: string) => v || '--'
                                },
    
                                {
                                    title: '失败原因',
                                    dataIndex: 'failReason',
                                    render: (v: string) => v || '--'
                                }
                            ],
                            title: '操作失败',
                            single: true,
                            contentTitle: '申请核价',
                            description: '以下物料无法申请',
                            warnMsg: '操作失败，请检查！',
                            failList: res.data?.failReasonMsgVOList
                        })
                        setShowResult(true)
                    }
                }
            }).finally(() => {
                getConsultInfo(state?.businessKey)
                resolve()
            })
        });
      };
    const applyPrice = async (e:any) => {
        const url = (typeApis as UncodedApi).applyAndSubmit
        url({
            processInstanceId: processInstanceId,
            taskKey,
            priceWbmId:state?.businessKey,
            ...e
        }).then(res => {
            if (res.data.resultFlag) {
                message.success('申请核价成功')
                getConsultInfo(state?.businessKey)
            } else {
                if (res.data?.failMaterial.code) {
                    setResultData({
                        tableColumns: [
                            {
                                title: '序号',
                                render: (v: string, record: any, index: number) => index + 1
                            },
                            {
                                title: '物料名称',
                                dataIndex: 'materialName',
                                render: (v: string) => v || '--'
                            },
                            {
                                title: '失败原因',
                                dataIndex: 'failReason',
                                render: (v: string) => v || '--'
                            }
                        ],
                        title: '操作失败',
                        single: true,
                        contentTitle: '申请核价',
                        description: '以下物料无法申请',
                        warnMsg: '操作失败，请检查！',
                        failList: [res.data?.failMaterial]
                    })
                    setShowResult(true)
                }
            }
            modal.close()
        })
    }

    const {run: handleApplyWblPrice } = useDebounceFn(
        () => {
            modal.open({
                title: '申请核价',
                onCancel: () => modal.close(),
                description: '无编码物料核价申请',
                content: <div>申请后不可修改，</div>,
                warningMsg: '请确认，是否继续？',
                type: 'form',
                formConfig: {
                    initialValues: { ...data?.commodityList?.[0], pricingApplicationUser: user.id,materialInfoAnsweringUserId: data?.materialInfoAnsweringUserId },
                    content: <>
                        <Form.Item
                            label="核价申请人"
                            name={'pricingApplicationUser'}
                        >
                            {user.nickname}
                        </Form.Item>
                        <Form.Item
                            label="物料信息答疑联系人"
                            name="materialInfoAnsweringUserId"
                            required
                            rules={[{ required: true }]}
                        >
                            <AnswerSelect />
                        </Form.Item>
                        <Form.Item
                            label="指派科室领导审批"
                            rules={[{ required: true }]}
                            name="assignDeptLeader"
                            required
                        >
                            <AnswerSelect />
                        </Form.Item>
                        <Form.Item
                            required
                            name="assignProcPricingUserEmail"
                            label="指定采购核价员邮箱号"
                            rules={[{ required: true }, {
                                validator: async (_: any, value: string) => {
                                    if (value && inputLimitedReg(5).test(value)) {
                                        throw new Error('请输入中英文、数字')
                                    }
                                }
                            }]}
                        >
                            <Input placeholder='请输入' maxLength={20} />
                        </Form.Item>
                    </>
                },
                onConfirm: (e: any) => applyPrice(e),
                footer: undefined
            }
            )
        },
        {
          wait: 500,
        },
    );
	return (
		<div>
			<Typography.Title level={5} style={{ marginBottom: '32px' }}>
				询价单号: {data?.priceItemCode || data?.priceWbmItemCode}
			</Typography.Title>
            {
                tabName == 'device' && <Record
                    dict={dict['consult_order_price_stage']}
                    processInstanceId={processInstanceId}
                    id={state?.businessKey}
                    getReplyRecord={getReplyRecord}
                    getTaskFieldsPermission={getTaskFieldsPermission}
                />
            }
			<div style={{ marginBottom: 48 }}>
				<TitleBar label="基本信息" />
				<Descriptions
					column={3}
					colon
					labelStyle={{ width: '42.5%',  textAlign: 'right', display: 'block', color: '#9D9D9D' }}
				>
					<Descriptions.Item label="创建人">{showStringByLength(data?.ownName, 12)}</Descriptions.Item>
					<Descriptions.Item label="咨询单位">{showStringByLength(data?.applyName, 12)}</Descriptions.Item>
					<Descriptions.Item label="受理方">{showStringByLength(data?.acquireName, 12)}</Descriptions.Item>
					<Descriptions.Item label="创建时间">
						{data?.createdTime && dayjs(data?.createdTime).format('YYYY-MM-DD HH:mm:ss')}
					</Descriptions.Item>
					<Descriptions.Item label="申请时间">
						{dayjs(data?.applicationTime).format('YYYY-MM-DD HH:mm:ss')}
                    </Descriptions.Item>
                    <Descriptions.Item label="">
                        <></>
					</Descriptions.Item>
				</Descriptions>
			</div>
			<div style={{ marginBottom: 48 }}>
                <TitleBar label="咨询信息" myChildren={todoTask.editableFieldTags?.includes('consultInfo') && data?.wbmPricingRecordFlag? (edit? <Space size={8}><Typography.Link onClick={() => saveConsult()}>保存</Typography.Link> <Typography.Link onClick={() => setEdit(false)}>取消</Typography.Link></Space>:<Typography.Link onClick={() => setEdit(true)}>编辑</Typography.Link>):<></>} />
                {
                    tabName == 'uncoded' ? 
                        <ConsultInfo tabName={tabName} refForm={formConsult} dict={dict} readonly={!edit} data={data} />
                        :
                        <Descriptions
                            column={3}
                            colon
                            labelStyle={{width:'42.5%',  textAlign: 'right', display: 'block', color: '#9D9D9D' }}
                        >
                            <Descriptions.Item label="项目名称">{data?.projectInfo?.name || '--'}</Descriptions.Item>
                            <Descriptions.Item label="项目编号" span={2}>{data?.projectInfo?.projectCode || '--'}</Descriptions.Item>
                            {tabName == 'device' && <Descriptions.Item label="询价说明" span={3}>{data?.inquiryDescription || '--'}</Descriptions.Item>}
                        </Descriptions>
                }
			</div>
			<div style={{ marginBottom: 64 }}>
				<Tabs
					defaultActiveKey="1"
					items={[
						{
							label: `询价${tabName == 'uncoded'?'物料':'商品'}`,
							key: '1',
							children: data?.commodityList && (
                                <Form form={form}>
                                    {
                                        tabName != 'uncoded'?
									<Table
                                        columns={
                                            approveConsultColumn({
                                                dict,
                                                tabName,
												visibleFieldTags: todoTask.visibleFieldTags,
												uneditableFieldTags: todoTask.uneditableFieldTags,
												editableFieldTags: todoTask.editableFieldTags,
												type: !!taskKey ? 'edit' : 'view',
												status: data?.status,
												expandedRowKeys: tabs.expandedRowKeys,
												setTabs: setTabs,
												setTips: setTips,
												tips: tips,
												hasPricingFlag:
                                                tabName== 'device'?
													data?.commodityList[0].hasPricingFlag &&
													data?.commodityList[0].isCustomize == 0 : data?.commodityList[0].hasPricingFlag,
                                                applyPrice: handleApplyPrice,
                                                form,
                                                isOms: false
                                            }) 
										}
										dataSource={data?.commodityList}
										scroll={{ x: 2800 }}
										pagination={false}
										rowKey="id"
										expandable={{
											expandedRowKeys: tabs.expandedRowKeys,
											showExpandColumn: false,
											expandedRowRender: (record, index) => (
												<ExpandableTable
													channelId={data?.acquirerChannelId}
													record={record}
													index={index}
													form={form}
													type={
														!!taskKey &&
														!todoTask.uneditableFieldTags?.includes('materialDetailList')
															? 'edit'
															: 'view'
													}
                                                    onSetImport={onSetImport}
												/>
											),
											rowExpandable: record => record.isCustomize == 1
										}}
									/>
                                    :
                                    <TableConfig
                                        dataSource={data?.commodityList}
                                        rowKey="id"
                                        scroll={{ x: 3800}}
                                        columns={
                                            approveUncodedConsultColumn({
                                                tabName,
                                                isOms: false,
                                                visibleFieldTags: todoTask.visibleFieldTags,
                                                uneditableFieldTags: todoTask.uneditableFieldTags,
                                                editableFieldTags: todoTask.editableFieldTags,
                                                type: !!taskKey ? 'edit' : 'view',
                                                status: data?.status,
                                                hasPricingFlag:
                                                (todoTask.editableFieldTags?.includes("pricingInfo") || todoTask.visibleFieldTags?.includes("pricingInfo"))
                                                    &&
                                                    data?.commodityList[0].hasWbmPricingRecord,
                                                applyPrice: handleApplyWblPrice,
                                                editingKey,
                                                dict,
                                                onSetEdit: setEditingKey,
                                                save: onSaveUncodedMaterial,
                                                onCancel: () => setEditingKey(null),
                                            })
                                        }
                                        pagination={false}
                                    />
                                }
									{/* <Form.Item shouldUpdate>
										{() => {
											return <pre>{JSON.stringify(form.getFieldsValue(), null, 2)}</pre>
										}}
									</Form.Item> */}
								</Form>
							)
						},
						...(data?.opptyProjectId
							? [
									{
										label: `项目信息`,
										key: '2',
										children: <OpptyInfo data={data?.projectInfo} dict={dict} />
									}
							  ]
							: [])
					]}
				/>
            </div>
            {ModalDOM}
            {showResult && <ResultModal visible={showResult} {...resultData} onOk={() => setShowResult(false)} />}
            
		</div>
	)
}
