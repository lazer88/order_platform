import TitleBar from '@/components/title-bar'
import { Descriptions, Form, Table, Tabs, Typography, message } from '@shared/deps/antd'
import { useState, useEffect, useContext } from '@shared/deps/react'
import { useLocation, useNavigate } from 'react-router-dom'
import { AContext } from '@/components/approval'
import { approveConsultColumn } from '../config'
import { PriceConsultCommodityItem, PriceConsultDetailHeader } from '@/interface/price-consult'
import { getDictInfo, showStringByLength } from '@/utils'
import ExpandableTable, { IMaterialItem } from './expandable-table'
import { queryTaskFormFieldPermission } from '@/api/finance/price-apply'
import { useDebounceFn, useSetState } from '@shared/deps/ahooks'
import { todoTaskType } from '@/views/approval/finance-price-application/view/interface'
import dayjs from '@shared/deps/dayjs'
import ResultModal, { IProps } from '@/components/result-modal'
import Record from './record'
import OpptyInfo from '../../../components/oppty-info'
import OperationFactory from '../../../operationFactory'

const dict = await getDictInfo(
	'consult_order_price_status,consult_adjustment_type,oppty_project_type,oppty_cross_regional_approval_result,consult_order_price_stage',
	undefined,
	undefined,
	true
)
interface PriceDetail extends PriceConsultDetailHeader {
	commodityList: PriceConsultCommodityItem[]
	projectInfo?: any
}
export default ({ onUpdateConfig, tabType }: any) => {
    const { state }: any = useLocation()
    const tabName = state?.tabName || tabType
	const navigate = useNavigate()
	const { taskId, toggle, onAsyncInit, onParamsHandler, processInstanceId, taskKey, taskName, onSetApprovalState,onCancel } = useContext(AContext)
	const [todoTask, setTodoTask] = useSetState<Partial<todoTaskType>>({})
	const { useForm } = Form
	const [form] = useForm()
	const [data, setData] = useState<PriceDetail>()
	const [tabs, setTabs] = useSetState<{
		expandedRowKeys: number[]
	}>({ expandedRowKeys: [] })
	const [tips, setTips] = useState<string | undefined>()
    const [showResult, setShowResult] = useState(false)
    const [resultData, setResultData] = useState<Omit<IProps, 'visible' | 'onOk'>>({
		tableColumns: [],
		single: true
    })
    const typeApis = OperationFactory.getApis(tabName);
    const getConsultInfo = async (id: number) => {
		const res = await typeApis.getOrderConsultApprovalDetail(id)
		const commodityList = await getCommodityList()
        const [commodityStartItem] = commodityList ?? []
		const { materialDetailList } = commodityStartItem ?? {}
        setTabs({ expandedRowKeys: [commodityList?.[0].id] })
        setData({
			...res.data,
			commodityList: commodityList.map((i: any) => ({
				...i,
				pricingFinishedDate: i.pricingFinishedDate?dayjs(i.pricingFinishedDate): undefined
			}))
		})
		form.setFieldsValue({
			materialDetailList
		})
	}

	const getCommodityList = async () => {
		let res: any = {}
		res = await typeApis.approveCommodityList(state?.businessKey)
		return Promise.resolve(res.data)
	}
	useEffect(() => {
        (state?.businessKey) && getConsultInfo(state?.businessKey)
        return () => {
            setShowResult(false)
        }
    }, [state])

	const onSubmit = () => {
        const fn = (data: object) => {
            onSetApprovalState?.({ submit: true })
			typeApis.approvePriceConsult( data).then(res => {
				if (res.data.result) {
					message.success('提交成功')
					onCancel?.()
				}
			}).catch(() => {
                onSetApprovalState?.({ submit: false })
            })
		}
		onParamsHandler?.().then(async value => {
			const { actionType } = value ?? {}
			const { materialDetailList, ...values } =
				actionType === 1 ? await form.validateFields() : form.getFieldsValue()
			const params = {
				actTaskHandleDTO: {
					...value,
					taskKey: taskKey,
					taskName: taskName
				},
                ...values,
                consultPriceId: state.businessKey,
				materialDetailList: !todoTask.uneditableFieldTags?.includes('materialDetailList')
					? materialDetailList
					: void 0
			}
			fn(params)
		})
    }
        const onSetImport = (list: IMaterialItem[]) => {
			const items: Partial<IMaterialItem>[] = list?.map(i => {
				return {
					type: i.type,
					commodityCode: i.commodityCode,
					commodityProductionCode: i.productionCode,
					modelOrName:i.skuName,
					unit: i.unit,
					qty: i.qty
				}
			})
			if (items.findIndex(i => i.type == 3) == -1) {
				items.unshift({ type: 3 })
			}
			form.setFieldsValue({
				materialDetailList: items
			})
		}
	useEffect(() => {
		const params = taskKey
			? {
					okButtonProps: {
						onClick: onSubmit
					},
					cancelButtonProps: {
						value: undefined
					}
			  }
			: {
					okButtonProps: {
						onClick: onSubmit,
						show: false
					},
					cancelButtonProps: {
						value: '关闭'
					}
			  }
		onUpdateConfig?.(params)
	}, [taskKey, todoTask])

	useEffect(() => {
		if (processInstanceId) {
			queryTaskFormFieldPermission({
				processInstanceId,
				taskKey
			})
				.then(({ data }) => {
					const { invisibleFieldTags, visibleFieldTags, editableFieldTags, uneditableFieldTags } = data
					setTodoTask({
						taskId,
						invisibleFieldTags,
						visibleFieldTags,
						editableFieldTags,
						uneditableFieldTags
					})
				})
				.finally(toggle)
		} else {
			toggle?.()
			onAsyncInit?.()
		}
    }, [processInstanceId])
    
    const { run:handleApplyPrice } = useDebounceFn(
        () => {
            typeApis.applyApprovalPricing({
                id: state?.businessKey,
                processInstanceIdList: [processInstanceId]
            }).then(res => {
                if (res.data.resultFlag) {
                    message.success('申请核价成功')
                    getConsultInfo(state?.businessKey)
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
            })
        },
        {
            wait: 500,
        },
    );

	return (
		<>
			<Typography.Title level={5}>询价单号: {data?.priceItemCode}</Typography.Title>
			<Record
				dict={dict['consult_order_price_stage']}
				processInstanceId={processInstanceId}
				id={state?.businessKey}
            />
            <div style={{ marginBottom: 48 }}>
                <TitleBar label="基本信息" />
                <Descriptions column={3} colon styles={{ label: {width: '150px', textAlign: 'right', justifyContent: 'end'} }}>
                    <Descriptions.Item label="创建人">{showStringByLength(data?.ownName as string, 12)}</Descriptions.Item>
                    <Descriptions.Item label="咨询单位">
                        {showStringByLength(data?.applyName as string, 12)}
                    </Descriptions.Item>
                    <Descriptions.Item label="受理方">
                        {showStringByLength(data?.acquireName as string, 12)}
                    </Descriptions.Item>
                    <Descriptions.Item label="创建时间">
                        {data?.createdTime && dayjs(data?.createdTime).format('YYYY-MM-DD HH:mm:ss')}
                    </Descriptions.Item>
                    <Descriptions.Item label="申请时间">
                        {data?.applicationTime && dayjs(data?.applicationTime).format('YYYY-MM-DD HH:mm:ss')}
                    </Descriptions.Item>
                </Descriptions>
            </div>
            <div style={{ marginBottom: 51 }}>
			    <TitleBar label="咨询信息" />
                <Descriptions column={3} colon labelStyle={{ width: '150px', textAlign: 'right', justifyContent: 'end' }}>
                    <Descriptions.Item label="项目名称">{data?.projectInfo?.name}</Descriptions.Item>
                    <Descriptions.Item label="项目编号">{data?.projectInfo?.projectCode}</Descriptions.Item>
                </Descriptions>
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
								<Table
									columns={
										approveConsultColumn({
											dict: dict,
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
                                            tabName == 'device'?data?.commodityList[0].hasPricingFlag &&
												data?.commodityList[0].isCustomize == 0 : data?.commodityList[0].hasPricingFlag,
                                            applyPrice: handleApplyPrice,
                                            tabName
										}) as any
									}
									dataSource={data?.commodityList}
									scroll={{ x: 2500 }}
									pagination={false}
									rowKey="id"
									expandable={{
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
										rowExpandable: record => record.isCustomize == 1,
										expandedRowKeys: tabs.expandedRowKeys,
										showExpandColumn: false
									}}
								/>
							</Form>
						)
					},
					...(data?.opptyProjectId
						? [
								{
									label: `项目信息`,
									key: '2',
									children: <OpptyInfo data={data} dict={dict} />
								}
						  ]
						: [])
				]}
                />
            </div>
			{showResult && <ResultModal visible={showResult} {...resultData} onOk={() => setShowResult(false)} />}
		</>
	)
}
