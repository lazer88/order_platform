import { FC, forwardRef, ForwardRefRenderFunction, useEffect, useMemo, useState } from '@shared/deps/react'
import {
	CONSULT_ORDER_TEMPLATE_TYPE,
	CONSULT_SOURCE_TYPE,
	CONSULT_TYPE_PROCESS_KEY,
	CREATE_CONSULT_STATUS,
	CREATE_CONSULT_SUB_TYPE,
	answerContentConfigList,
	checkConfigList,
	commonConsultContentConfigList,
	largeConsultContentConfigList,
	productInfoConfigList,
	productSelectInfoConfigList,
	productionSelectionFormConfig
} from '../../config'
import TitleBar from '@/components/title-bar'
import Description from '../description'
import Style from './index.module.scss'
import { Spin, Table } from '@shared/deps/antd'

import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import {
	getConsultOrderDeliveryByCode,
	getConsultOrderDeliveryReplyRecord,
	getConsultOrderManageDeliveryByCode
} from '@/api/consult/order-fob'
import { IConsultFobListItem, IConsultOrderDeliveryDetail } from '@/interface/consult-order'
import dayjs from '@shared/deps/dayjs'
import { getProjectInfoByParam } from '@/api/finance/price-apply'
import { ObjectMapStructure, getDictDetails } from '@/utils/dict.handler'
import { getWaterMachineUsageEnv, handleReceiveDeliveryConsultData } from '../../../create/util'
import useCategoryOptions from '../../hooks'
import { checkConsultTableColumn, orderDeliveryCheckSecondContent, orderDeliveryApprovalColumns } from './config'
import { IOrderDeliveryReplyRecordListItem } from '../../interface'
import { useSelector } from 'react-redux'
import { StoreState } from '@/store'
import { getTaskListHistoryPage, getTaskListPage } from '@/api/approval'
import Template from '@/components/template'
import ImportPrice, { IImportPriceRef } from '../import-price'
import { CommodityItem } from '@shared/src/views/consult/components/spare-parts-commodity/config'

interface IProps {
	data?: Pick<
		IConsultFobListItem,
		'id' | 'consultType' | 'processInstanceId' | 'innerProcessInstanceId' | 'processInstanceIdList'
	>
	isApprove?: boolean
	subType?: CREATE_CONSULT_SUB_TYPE
}

const dict = await getDictDetails(
	`oppty_project_type,oppty_project_status,oppty_participation_mode,oppty_project_type,consult_market_conditions,consult_fixed_or_variable_frequency,consult_product_type,consult_order_delivery_status,consult_action_type,consult_reply_device_details_product_type,consult_order_delivery_root_org_whitelist_config,consult_order_second_order_consult_root_org_whitelist_config,consult_second_class_reply_option`,
	false,
	ObjectMapStructure
)

const CheckDrawerContent: ForwardRefRenderFunction<IImportPriceRef, IProps> = (
	{ data, isApprove = false, subType },
	ref
) => {
	const [templateData, setTemplateData] = useState<IConsultOrderDeliveryDetail>()
	const [projectDetail, setProjectDetail] = useState<any>()
	const [machineType, setMachineType] = useState<CONSULT_ORDER_TEMPLATE_TYPE>()
	const { user } = useSelector((store: StoreState) => store.counter)
	const [cateOptions] = useCategoryOptions()
	const [loading, setLoading] = useState(false)
	const [approvalList, setApprovalList] = useState<any>([])
	const [commonOpts, setCommonOpts] = useSetState<{
		nonStandOptions: any[]
		envOptions: any[]
		envUsageOptions: any[]
		envCorrosiveOptions: any[]
	}>({
		nonStandOptions: [],
		envOptions: [],
		envUsageOptions: [],
		envCorrosiveOptions: []
	})

	const [consultTemplate, setConsultTemplate] = useState<any>()

	const [replyData, setReplyData] = useState<IOrderDeliveryReplyRecordListItem[]>([])
// 备品备件 查看展开收起
	const [expandedRowKeys, setExpandedRowKeys] = useState<React.Key[]>([])

	const toggleExpand = useMemoizedFn((record: CommodityItem) => {
		
		const isExpanded = expandedRowKeys.includes(record.key)
		if (isExpanded) {
			setExpandedRowKeys(expandedRowKeys.filter(k => k !== record.key))
		} else {
			setExpandedRowKeys([...expandedRowKeys, record.key])
		}
	})
	const showApprovalTableMap = useMemo(() => {
		if (isApprove) {
			// 审批的时候下方就会有审批记录，不需要再进行展示，不需要经过白名单来控制
			return
		}
		if (!data?.processInstanceId && !data?.innerProcessInstanceId && !data?.processInstanceIdList?.length) {
			return
		}
		if (!templateData) {
			return
		}
		// 没有值是在审批的时候货期咨询没办法知道是3还是4，所以默认给3
		const consultType = templateData.consultType ?? CREATE_CONSULT_STATUS.FOB

		const whiteListName =
			templateData.consultType === CREATE_CONSULT_STATUS.SECOND_ORDER
				? 'consult_order_second_order_consult_root_org_whitelist_config' // 二类订单白名单
				: 'consult_order_delivery_root_org_whitelist_config' // 普通咨询白名单
		const rootOrgId = user.rootOrgId || ''
		let keys = CONSULT_TYPE_PROCESS_KEY[consultType as 3 | 4 | 7]
		// 没有白名单的则只展示内部记录
		if (dict?.[whiteListName]?.[rootOrgId] === undefined) {
			keys = [keys[1]]
		}
		return {
			show: true,
			processKey: keys
		}
	}, [data, templateData])

	useEffect(() => {
		if (showApprovalTableMap?.show) {
			getTaskListHistoryPage({
				businessId: data?.id,
				processKeyList: showApprovalTableMap.processKey
			}).then(({ data }) => {
				setApprovalList(data)
			})
		}
	}, [showApprovalTableMap?.show])

	// 是否已完结
	const isFinish = useMemo(() => {
		const isFinish = templateData ? dict?.consult_order_delivery_status?.[templateData?.status] === '已完结' : false
		return isFinish
	}, [templateData, dict])

	// useEffect(() => {
	// 	if (isFinish && data) {
	//         // 二类订单答复内容表格需要权限查看
	// 		if (data?.consultType === CREATE_CONSULT_STATUS.SECOND_ORDER && data.processInstanceId) {
	// 			queryTaskFormFieldPermission({
	// 				processInstanceId: data.processInstanceId,
	// 				// taskKey: data.todoTasks[0]?.taskKey
	// 			}).then(v => {
	// 				if (v.data) {
	//                     setVisibleFieldTags(v?.data?.visibleFieldTags ?? [])
	// 				} else {
	// 					message.error(v.msg)
	// 				}
	// 			})
	// 		}
	// 	}
	// }, [isFinish, data])

	useEffect(() => {
		if (!open) {
			setTemplateData(undefined)
			setProjectDetail(undefined)
			setMachineType(undefined)
			setConsultTemplate(undefined)
			setReplyData([])
		}
	}, [open])

	// 获取咨询单详情
	const getConsultOrderDetail = useMemoizedFn(async (data: Pick<IConsultFobListItem, 'id' | 'consultType'>) => {
		setLoading(true)
		const api =
			subType === CREATE_CONSULT_SUB_TYPE.IMPORT_PRICE
				? getConsultOrderManageDeliveryByCode
				: getConsultOrderDeliveryByCode
		const res = await api({
			consultId: data.id,
			consultType: data.consultType
		})
		setTemplateData(res.data)
	})

	const handleData = useMemoizedFn(async () => {
		if (!templateData) {
			return
		}
		if (templateData?.opptyProjectId) {
			getProjectInfoByParam({
				id: templateData?.opptyProjectId
			}).then(res => {
				setProjectDetail({
					...res.data,
					engineeringDescription: templateData.engineeringDescription
				})
			})
		}
		const resultData = await handleReceiveDeliveryConsultData([templateData] as any, cateOptions as any)
		const { categoryMap, envUsageOptionsMap, envCorrosiveOptionsMap, standPointData, consultList } =
			resultData ?? {}
		const machineType = categoryMap?.[templateData.categoryId] || CONSULT_ORDER_TEMPLATE_TYPE.COMMON
		setMachineType(machineType)
		setCommonOpts({
			envUsageOptions: envUsageOptionsMap?.[templateData.usageEnv] ?? [],
			envCorrosiveOptions: envCorrosiveOptionsMap?.[templateData.usageScenarios] ?? [],
			nonStandOptions: standPointData?.[templateData.categoryId] ?? []
		})
		setConsultTemplate(consultList[0])
		setLoading(false)
	})

	const _getWaterMachineUsageEnv = useMemoizedFn(async () => {
		const envInfoOpts = await getWaterMachineUsageEnv()
		setCommonOpts({
			envOptions: envInfoOpts ?? []
		})
	})

	const getConsultReplyData = useMemoizedFn(async (id: number) => {
		const res = await getConsultOrderDeliveryReplyRecord(id)
		if (res.data) {
			setReplyData(res.data)
		}
	})

	useEffect(() => {
		// 获取项目信息
		if (templateData && cateOptions) {
			handleData()
		}
	}, [templateData, cateOptions])

	useEffect(() => {
		if (data) {
			getConsultOrderDetail(data)
			getConsultReplyData(data.id)
			_getWaterMachineUsageEnv()
		}
	}, [data])

	// 渲染项目信息
	const renderInfo = useMemo(() => {
		return (
			<div className="mb-64">
				<TitleBar label="项目信息"></TitleBar>
				<div className="pl-16 pr-16">
					<Description data={projectDetail} configList={checkConfigList(dict)} span={8} />
				</div>
			</div>
		)
	}, [projectDetail])

	const renderTitle = useMemo(() => {
		return (
			<div className={Style['title-wrapper']}>
				<div className={Style['title-code']}>
					<span className="mr-16">咨询子单号: {templateData?.itemCode ?? '--'}</span>{' '}
					<span>咨询单号：{templateData?.code ?? '--'}</span>
				</div>
				<div className={Style['title-info']}>
					<div className={Style['title-info-item']}>
						<div className={Style['title-info-item-label']}>申请人</div>
						<div className={Style['title-info-item-value']}>{templateData?.applicationPerson ?? '--'}</div>
					</div>
					<div className={Style['title-info-item']}>
						<div className={Style['title-info-item-label']}>申请人联系电话</div>
						<div className={Style['title-info-item-value']}>
							{templateData?.applicationPersonPhone ?? '--'}
						</div>
					</div>
					<div className={Style['title-info-item']}>
						<div className={Style['title-info-item-label']}>申请时间</div>
						<div className={Style['title-info-item-value']}>
							{templateData?.applicationTime
								? dayjs(templateData?.applicationTime).format('YYYY-MM-DD HH:mm')
								: '--'}
						</div>
					</div>
				</div>
			</div>
		)
	}, [templateData])
	
	const renderConsult = useMemo(() => {
		const sourceType = consultTemplate?.sourceType
		let answerContent: JSX.Element | null = null
		let productContent: JSX.Element | null = null
		let content
		let consultAnswerContent
		let answerProgress = (
			<div>
				<TitleBar label="答复进度" />
				<Table pagination={false} columns={checkConsultTableColumn(dict)} dataSource={replyData} />
			</div>
		)
		const approveRecord = (
			<Template open={showApprovalTableMap?.show}>
				<div className="mt-64">
					<TitleBar label="审批记录" />
					<Table pagination={false} columns={orderDeliveryApprovalColumns} dataSource={approvalList} />
				</div>
			</Template>
		)
		const isSecond = machineType === CONSULT_ORDER_TEMPLATE_TYPE.SECOND
		const isSpareParts = machineType === CONSULT_ORDER_TEMPLATE_TYPE.SPARE_PARTS
		const deliveryReply = consultTemplate?.deliveryReplyVO

		// const consultType = templateData?.consultType
		const newAnswerContent = [...answerContentConfigList]
		// 货期咨询需要去掉财务报价
		// if (consultType === CREATE_CONSULT_STATUS.FOB) {
		// 	newAnswerContent.pop()
		// }
		// 全新发起的咨询内容
		if (sourceType === CONSULT_SOURCE_TYPE.NEW) {
			// 合并产品选型信息到答复内容里面
			const configList = [
				...productSelectInfoConfigList(dict, isSpareParts, expandedRowKeys, setExpandedRowKeys, toggleExpand),
				...newAnswerContent
			]
			answerContent = (
				<Description
					ellipsisExclude={['selectionReportFile']}
					data={{...deliveryReply, partsCommodityVOList:consultTemplate?.partsCommodityVOList	}}
					title="产品选型信息"
					configList={configList}
					span={8}
				/>
			)
		} else {
			// 产品选型那过来的咨询内容
			productContent = (
				<Description
					data={{...deliveryReply, partsCommodityVOList:consultTemplate?.partsCommodityVOList}}
					title="产品选型信息"
					configList={productSelectInfoConfigList(
						dict,
						isSpareParts,
						expandedRowKeys,
						setExpandedRowKeys,
						toggleExpand
					)}
					span={8}
					ellipsisExclude={['selectionReportFile']}
				/>
			)
			answerContent = (
				<>
					<Description data={deliveryReply} title="答复内容" configList={newAnswerContent} />
				</>
			)
		}
		if (
			machineType === CONSULT_ORDER_TEMPLATE_TYPE.COMMON ||
			machineType === CONSULT_ORDER_TEMPLATE_TYPE.MACHINE ||
			machineType === CONSULT_ORDER_TEMPLATE_TYPE.SPARE_PARTS
		) {
			content = (
				<>
					<div className="mb-64">
						{(machineType === CONSULT_ORDER_TEMPLATE_TYPE.COMMON ||
							machineType === CONSULT_ORDER_TEMPLATE_TYPE.SPARE_PARTS) && (
							<Description
								title="咨询内容"
								data={consultTemplate}
								configList={commonConsultContentConfigList(dict, {
									isSpareParts: machineType === CONSULT_ORDER_TEMPLATE_TYPE.SPARE_PARTS,
									...commonOpts
								})}
								ellipsisExclude={['file']}
							/>
						)}
						{machineType === CONSULT_ORDER_TEMPLATE_TYPE.MACHINE && (
							<Description
								title="咨询内容"
								data={consultTemplate}
								configList={largeConsultContentConfigList(dict)}
								ellipsisExclude={['file']}
							/>
						)}
					</div>
				</>
			)
			consultAnswerContent = (
				<div className="mb-64">
					{/* 产品选型过来的需要带上产品选型信息 */}
					{sourceType === CONSULT_SOURCE_TYPE.PRODUCT_SELECT && productContent}
					{/* 为完结且不是产品选型过来，且不是二类订单的，需要展示用户自己上传的产品选型信息 */}
					{!isFinish &&
						sourceType === CONSULT_SOURCE_TYPE.NEW &&
						machineType !== CONSULT_ORDER_TEMPLATE_TYPE.SPARE_PARTS && (
							<Description
								data={deliveryReply}
								title="产品选型信息"
								configList={productionSelectionFormConfig}
								span={8}
								ellipsisExclude={['selectionReportFile']}
							/>
						)}
					{/* 已完结才需要显示产品选型信息 */}
					{isFinish && answerContent}
				</div>
			)
		} else if (machineType === CONSULT_ORDER_TEMPLATE_TYPE.SECOND) {
			content = orderDeliveryCheckSecondContent({
				data: consultTemplate,
				isFinish,
				dict,
				isApprove
			})
		}
		return (
			<div>
				<TitleBar label="咨询信息" />
				<div className={Style['consult-wrapper']}>
					<div className="mb-64">
						<Description title="产品信息" configList={productInfoConfigList} data={consultTemplate} />
					</div>
					{content}
					<Template open={subType === CREATE_CONSULT_SUB_TYPE.IMPORT_PRICE}>
						<div className="mb-64">
							<TitleBar label={'答复内容'} />
							<ImportPrice
								ref={ref}
								consultId={templateData?.id}
								replyId={templateData?.replyDeviceDetailsVO?.replyId}
							/>
						</div>
					</Template>
					<Template open={isSecond}>
						{answerProgress}
						{approveRecord}
					</Template>
				</div>

				<Template open={!isSecond}>
					<div className="mt-64">
						<TitleBar label="答复信息" />
						<div className={Style['consult-wrapper']}>
							{consultAnswerContent}
							{answerProgress}
						</div>
					</div>
					{approveRecord}
				</Template>
			</div>
		)
	}, [showApprovalTableMap, consultTemplate, machineType, commonOpts, replyData, isFinish, approvalList, isApprove,expandedRowKeys])

	return (
		<Spin spinning={loading}>
			{renderTitle}
			{renderInfo}
			{renderConsult}
		</Spin>
	)
}

export default forwardRef(CheckDrawerContent)
