import useLocation from '@/hooks/use-location'
import TitleBar from '@/components/title-bar'
import {
	CONSULT_ORDER_TEMPLATE_TYPE,
	CONSULT_SECOND_SPECIAL_NAME,
	CREATE_CONSULT_STATUS,
	commonConsultFormConfig,
	createOrderInfoConfig,
	machineConsultFormConfig,
	productInfoFormConfig,
	productSelectInfoConfigList,
	productionSelectionFormConfig
} from '../order-delivery/config'
import Description from '../order-delivery/components/description'
import { Button, Col, Descriptions, Empty, Form, Input, Space, Spin, message } from '@shared/deps/antd'
import { useDebounceFn, useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { useEffect, useMemo, useState } from '@shared/deps/react'
import Style from './index.module.scss'
import ScrollBar from '@/components/scroll-bar'
import ChooseModal from '@/components/choose-modal'
import { getProjectInfoByParam } from '@/api/finance/price-apply'
import { DELIVERY_CREATE_FORM_LIST_NAME, deliveryProjectChooseColumn, deliveryProjectSearchSchema } from './config'
import { ObjectMapStructure, getDictDetails } from '@/utils/dict.handler'
import {
	addConsultOrderDelivery,
	addConsultOrderDeliveryDraft,
	checkConsultOrderDispatchRuler,
	getEditConsultOrderDeliveryDetail,
	getUserProjectPageList,
	saveSparePartsTemplateDraft,
	submitSparePartsTemplate
} from '@/api/consult/order-fob'
import { useBoolean } from '@/hooks'
import CompConfirmModal, { ConfirmProps } from '@/components/confirm-modal'
import { IResponseData } from '@/interface/api'

import reactBus from '@/utils/react-bus'
import { get } from '@shared/deps/lodash'
import { DefaultOptionType } from '@shared/deps/antd'
import {
	genConfigFormItem,
	getCategoryMachineType,
	getStandardPoint,
	getWaterMachineCorrosive,
	getWaterMachineUsageEnv,
	getWaterMachineUse,
	handleDeliverySubmitData,
	handleReceiveDeliveryConsultData,
	numberToZhDict
} from './util'
import useCategoryOptions from '../order-delivery/hooks'
import { useDispatch, useSelector } from 'react-redux'
import { StoreState } from '@/store'
import { ICategoryListItem, IEditConsultOrderDeliveryDetail, IOrderDeliveryReplyVO } from '@/interface/consult-order'
import Template from '@/components/template'
import { secondaryConsultFormConfig } from '../order-delivery/second.config'
import noData from '@/assets/images/nodata.png'
import { cx } from '@shared/deps'
import { ICheckDispatchRulerUsingPOSTParams } from '@/interface/consult/order-fob'
import ResultModal, { IProps } from '@/components/result-modal'
import dayjs from 'dayjs'
import { getConstultUserDetail } from '@/api/consult/technical'
import { setUser } from '@/store/features/counter'
import { SPARE_PARTS_NAME } from './config'
interface ILocationProps {
	state?: {
		type?: 'reConsult'
		id?: number // 货期咨询单id
		consultType?: CREATE_CONSULT_STATUS // 货期3，货期+价格4
		sourceId?: number // 技术咨询单id
		categoryId?: number // 产品分类id
		categoryName?: string // 产品分类名称
		model?: string // 产品机型
		commodityId?: string // 产品机型id
		projectId?: string // 项目id
		file?: {
			name: string
			src: string
		}[]
		technologyReply?: IOrderDeliveryReplyVO
		engineeringDescription?: string // 工程详细说明
	}
}

const dict = await getDictDetails(
	`oppty_project_type,oppty_project_status,oppty_participation_mode,oppty_project_type,consult_market_conditions,consult_fixed_or_variable_frequency,consult_product_type,consult_order_delivery_type`,
	false,
	ObjectMapStructure
)

const CreateConsult = () => {
	const [form] = Form.useForm()

	const [chooseModalData, setChooseProjectModalData] = useSetState<any>({
		visible: false,
		data: []
	})
	const [projectDetail, setProjectDetail] = useState<any>()
	const [confirmModalVisible, confirmModal] = useBoolean()
	const [modalData, setModalData] = useState<Omit<ConfirmProps, 'visible'>>({
		title: '',
		description: '',
		onCancel: () => {}
	})

	const { state: HistoryState } = useLocation() as ILocationProps
	const { user } = useSelector((store: StoreState) => store.counter)
	const [cateOptions] = useCategoryOptions<ICategoryListItem>({
		filterCategory: (data: ICategoryListItem) => {
			if (Number(HistoryState?.consultType) === CREATE_CONSULT_STATUS.SECOND_ORDER) {
				return data.name === CONSULT_SECOND_SPECIAL_NAME
			}
			return data.name !== CONSULT_SECOND_SPECIAL_NAME
		}
	})
	const [loading, setLoading] = useState(false)
	const [btnLoading, setBtnLoading] = useState(false)

	const [copyDisabled, setCopyDisabled] = useState(false)

	// 咨询单回复产品信息
	const [deliveryReplyData, setDeliveryReplyData] = useState<IOrderDeliveryReplyVO>()
	const [isRejectConsult, setIsRejectConsult] = useState<boolean>(false)
	// 通用模板环境变量
	const [waterMachineData, setWaterMachineData] = useSetState<{
		envInfoOptions: DefaultOptionType[]
		envUsageOptionsMap: Record<string, DefaultOptionType[]>
		envCorrosiveOptionsMap: Record<string, DefaultOptionType[]>
	}>({
		envInfoOptions: [],
		envUsageOptionsMap: {},
		envCorrosiveOptionsMap: {}
	})

	const [consultData, setConsultData] = useState<IEditConsultOrderDeliveryDetail>()

	const dispatch = useDispatch()
	// 再次咨询
	const isReConsult = useMemo(() => {
		// 再次咨询或者再次咨询编辑
		return HistoryState?.type === 'reConsult' || !!consultData?.relationId
	}, [HistoryState?.type, consultData?.relationId])
	// 是否为备品备件咨询
	const [isSpareParts, setIsSpareParts] = useState<boolean>(false)

	const [nonStandardDataMap, setNonStandardDataMap] = useSetState<Record<string, DefaultOptionType[]>>({})

	const [resultData, setResultData] = useSetState<Omit<IProps, 'onOk'>>({
		visible: false,
		single: true,
		width: 500,
		contentTitle: '提交失败',
		warnMsg: '无法操作，请进行检查！',
		tableColumns: [
			{
				title: '序号',
				dataIndex: 'index',
				render: (_: any, __: any, index: number) => index + 1
			},
			{
				title: '产品系列',
				dataIndex: 'category',
				render: (text: string) => (text ? text : '--')
			}
		],
		title: '提交失败'
	})

	// 技术咨询跳转过来初始化
	const initFromTech = useMemoizedFn(async () => {
		if (HistoryState?.categoryId) {
			const category = {
				value: HistoryState?.categoryId,
				label: HistoryState?.categoryName
			}
			// 获取模板等信息
			await handleChangeCategory(category, [DELIVERY_CREATE_FORM_LIST_NAME, 0])
			const setData: any = {
				category,
				model: HistoryState?.model
					? {
							label: HistoryState?.commodityId ? HistoryState?.model : undefined,
							value: HistoryState?.commodityId ? HistoryState?.commodityId : HistoryState?.model
					  }
					: undefined,
				file: HistoryState?.file?.map(i => {
					return {
						name: i.name,
						src: i.src
					}
				}),
				sourceId: HistoryState?.sourceId
			}
			for (let key of Reflect.ownKeys(setData)) {
				form.setFieldValue([DELIVERY_CREATE_FORM_LIST_NAME, 0, key as string], setData[key])
			}
		}
		// 项目工程说明
		if (HistoryState?.engineeringDescription) {
			form.setFieldValue('engineeringDescription', HistoryState?.engineeringDescription)
		}
		// 获取项目id
		if (HistoryState?.projectId) {
			handleSelectModalGoods({ id: HistoryState?.projectId })
		}
		// 获取产品信息
		if (HistoryState?.technologyReply) {
			setDeliveryReplyData(HistoryState?.technologyReply)
		}
	})

	useEffect(() => {
		// 技术咨询跳转过来初始化
		initFromTech()
		_getWaterMachineUsageEnv()
		// 新增的进入页面自动打开选择项目,屏蔽回填和技术咨询跳过来的
		if (!HistoryState?.id && !HistoryState?.projectId) {
			handleOpenSelectProject()
		}
		getUserMobile()
	}, [])

	const getUserMobile = useMemoizedFn(async () => {
		if (!user?.mobile) {
			getConstultUserDetail(user?.id ?? 0).then(({ data }) => {
				dispatch(setUser({ ...user, mobile: data?.mobile }))
			})
		}
	})

	// 回显数据
	const getEditDeliverData = useMemoizedFn(async (id: number) => {
		setLoading(true)

		const res = await getEditConsultOrderDeliveryDetail({
			consultId: id,
			consultType: HistoryState?.consultType
		})
		if (res.data) {
			const {
				opptyProjectId,
				consultDeliveryItemVOList,
				code,
				consultType,
				id,
				engineeringDescription,
				sourceId,
				deliveryReplyVO,
				status,
				relationId
			} = res.data

			setConsultData(res.data)

			if (opptyProjectId) {
				handleSelectModalGoods({ id: opptyProjectId })
			}
			if (consultDeliveryItemVOList) {
				const resultData = await handleReceiveDeliveryConsultData(
					consultDeliveryItemVOList,
					cateOptions as any,
					HistoryState?.type,
					sourceId
				)
				const { consultList, standPointData, envUsageOptionsMap, envCorrosiveOptionsMap } = resultData

				setNonStandardDataMap(standPointData)
				setWaterMachineData({
					envUsageOptionsMap,
					envCorrosiveOptionsMap
				})

				setIsSpareParts(
					consultList.some((item: any) => item.category?.label?.includes(SPARE_PARTS_NAME.ALL_NAME))
				)
				form.setFieldsValue({
					[DELIVERY_CREATE_FORM_LIST_NAME]: consultList,
					engineeringDescription,
					id: HistoryState?.type === 'reConsult' ? undefined : id, // 再次咨询不要id
					consultType,
					code,
					relationId: HistoryState?.type === 'reConsult' ? id : relationId,
					sourceId: sourceId
				})
			}
			if (deliveryReplyVO) {
				setDeliveryReplyData(deliveryReplyVO)
			}
			// 有单号的都不能复制
			if (code) {
				setCopyDisabled(true)
			}
			// 已驳回23,待修改192，一个是管理端驳回，一个是客户端驳回，的可以新增卡片
			if (status === 23 || status === 192) {
				setIsRejectConsult(true)
			}
		}
		setLoading(false)
	})

	useEffect(() => {
		if (HistoryState?.id && cateOptions) {
			getEditDeliverData(HistoryState.id)
		}
	}, [cateOptions])

	const _getWaterMachineUsageEnv = useMemoizedFn(async () => {
		const envInfoOpts = await getWaterMachineUsageEnv()
		setWaterMachineData({
			envInfoOptions: envInfoOpts ?? []
		})
	})

	const _getWaterMachineUse = useMemoizedFn(async (envId: string) => {
		const usageInfoOpts = await getWaterMachineUse(envId)
		setWaterMachineData({
			envUsageOptionsMap: {
				[envId]: usageInfoOpts ?? []
			}
		})
	})

	const _getWaterMachineCorrosive = useMemoizedFn(async (usageId: string) => {
		const corrosiveInfoOpts = await getWaterMachineCorrosive(usageId)
		setWaterMachineData({
			envCorrosiveOptionsMap: {
				[usageId]: corrosiveInfoOpts ?? []
			}
		})
	})

	// 检测咨询单是否需要维护派单规则
	const handleCheckDispatchRuler = useMemoizedFn(async params => {
		const data: ICheckDispatchRulerUsingPOSTParams = {
			categoryIdList: !isSpareParts
				? params?.commonTemplateItemList?.map((i: any) => i.categoryId)
				: params?.sparePartsTemplateItemList?.map((i: any) => i.categoryId),
			consultType: params?.consultType,
			projectId: params?.opptyProjectId,
			projectParticipationMode: projectDetail?.participationMode
		}
		return await checkConsultOrderDispatchRuler(data)
	})

	// 提交
	const { run: handleSubmit } = useDebounceFn(
		async () => {
			if (!projectDetail?.id) {
				message.warning('请先选择项目')
				return
			}
			if (btnLoading) {
				return
			}

			const values = await form.validateFields()
			try {
				setBtnLoading(true)
				let res: IResponseData<any> | undefined = undefined
				const params = handleDeliverySubmitData({
					values,
					consultType: HistoryState?.consultType ?? values?.consultType,
					sourceId: HistoryState?.sourceId ?? values?.sourceId,
					projectDetail: projectDetail,
					deliveryReplyData: deliveryReplyData,
					isReConsult,
					isSpareParts
				})
				// 检测是否符合规则
				const dispatchRuleCheckRes = await handleCheckDispatchRuler(params)
				if (!dispatchRuleCheckRes?.data?.checkResult) {
					// 没有校验通过
					setResultData({
						visible: true,
						description: dispatchRuleCheckRes?.data?.failMessage,
						failList: dispatchRuleCheckRes?.data?.failedCategoryPathNameList?.map((i: string) => ({
							category: i
						}))
					})
					return
				}
				console.log('params', params)

				res = isSpareParts ? await submitSparePartsTemplate(params) : await addConsultOrderDelivery(params)
				if (res?.code === '00000') {
					message.success('提交成功')
					reactBus.$emit('closeCurrentPage')
				} else {
					message.error(res?.msg)
				}
			} catch (error) {
				handleApiError(error)
			} finally {
				setBtnLoading(false)
			}
		},
		{
			wait: 300,
			leading: true
		}
	)

	// 存草稿
	const { run: handleSaveDraft } = useDebounceFn(
		async () => {
			if (btnLoading) {
				return
			}
			if (!projectDetail?.id) {
				message.warning('请先选择项目')
				return
			}
			const values = await form.getFieldsValue()
			if (!isSpareParts) {
				const namePath =
					values?.[DELIVERY_CREATE_FORM_LIST_NAME]?.map((i: any, idx: number) => {
						return [DELIVERY_CREATE_FORM_LIST_NAME, idx, 'category']
					}) ?? []
				// 存草稿只需校验产品系列

				await form.validateFields([...namePath])
			} else {
				await form.validateFields()
			}
			setBtnLoading(true)
			try {
				const params = handleDeliverySubmitData({
					values,
					consultType: HistoryState?.consultType ?? values?.consultType,
					sourceId: HistoryState?.sourceId ?? values?.sourceId,
					projectDetail: projectDetail,
					deliveryReplyData: deliveryReplyData,
					isReConsult,
					isSpareParts
				})
				const res = isSpareParts
					? await saveSparePartsTemplateDraft(params)
					: await addConsultOrderDeliveryDraft(params)
				if (res?.code === '00000') {
					message.success('提交成功')
					reactBus.$emit('closeCurrentPage')
				} else {
					message.error(res?.msg)
				}
			} catch (error) {
				handleApiError(error)
			} finally {
				setBtnLoading(false)
			}
		},
		{
			wait: 300,
			leading: true
		}
	)

	const handleApiError = useMemoizedFn((err: any) => {
		if (err?.response?.data?.popupType == 2 || err?.popupType == 2) {
			setModalData({
				width: 360,
				title: '操作失败',
				onCancel: () => confirmModal.off(),
				description: '提交货期咨询',
				content: (
					<div style={{ marginBottom: 8, fontSize: 12, color: '#333' }}>
						{err?.response?.data?.msg ?? err?.msg}
					</div>
				),
				warningMsg: '提交失败，请进行检查！',
				// warningMsg: '货期已知，不能重复提交咨询！',
				footer: [
					{
						key: 'submit',
						type: 'primary',
						onClick: () => confirmModal.off(),
						btnText: '确定'
					}
				]
			})
			confirmModal.on()
		} else {
			message.error(`${err?.response?.data?.msg ?? err?.msg}`)
		}
	})

	const handleOpenSelectProject = useMemoizedFn(() => {
		// 打开选择项目弹窗)
		setChooseProjectModalData({
			visible: true
		})
	})

	const handleCloseChooseModal = useMemoizedFn(() => {
		setChooseProjectModalData({
			visible: false
		})
	})
	// 选择项目
	const handleSelectModalGoods = useMemoizedFn((values, resetHistoryData = false) => {
		getProjectInfoByParam({ id: values.id }).then(res => {
			const { data } = res
			setProjectDetail({
				...data,
				id: values.id
			})
			form.setFieldValue('opptyProjectId', values.id)
			// 重置二类历史咨询单
			if (resetHistoryData) {
				const list = form.getFieldValue(DELIVERY_CREATE_FORM_LIST_NAME)
				if (list?.length) {
					list.forEach((item: any, index: number) => {
						form.setFieldValue([DELIVERY_CREATE_FORM_LIST_NAME, index, 'itemHistoryConsultList'], undefined)
					})
				}
			}
		})
	})

	// 复制item
	const handleCopyFormValue = useMemoizedFn(async (add: Function, index: number, isNew?: boolean) => {
		if (isNew) {
			add({}, index + 1)
			return
		}
		const values = await form.getFieldsValue()
		add(
			{
				...values?.[DELIVERY_CREATE_FORM_LIST_NAME]?.[index],
				deliveryItemId: undefined,
				code: undefined
			},
			index
		)
	})

	// 更改产品系列
	const handleChangeCategory = useMemoizedFn(async (value: any, dataPath: any) => {
		const categoryId = value.value
		const categoryName = value.label
		setIsSpareParts(categoryName.includes(SPARE_PARTS_NAME.ALL_NAME))
		// 获取模板类型
		let machineType
		if (Number(HistoryState?.consultType) === CREATE_CONSULT_STATUS.SECOND_ORDER) {
			machineType = CONSULT_ORDER_TEMPLATE_TYPE.SECOND
		} else {
			const map = await getCategoryMachineType([categoryId])

			machineType = map?.[categoryId]
				? map?.[categoryId]
				: categoryName.includes(SPARE_PARTS_NAME.ALL_NAME)
				? CONSULT_ORDER_TEMPLATE_TYPE.SPARE_PARTS
				: CONSULT_ORDER_TEMPLATE_TYPE.COMMON
		}

		const [rootName, idx] = dataPath
		form.setFieldValue([rootName, idx, 'machineType'], machineType)
		// 重置系列
		form.setFieldValue([rootName, idx, 'model'], undefined)

		// 大机组需要预设是否有强制项默认值 0否，1是
		if (
			machineType === CONSULT_ORDER_TEMPLATE_TYPE.MACHINE &&
			!form.getFieldValue([rootName, idx, 'isMandatoryFulfillmentItem'])
		) {
			form.setFieldValue([rootName, idx, 'isMandatoryFulfillmentItem'], 0)
		}
		// 通用模板需要获取非标点
		if (machineType === CONSULT_ORDER_TEMPLATE_TYPE.COMMON) {
			// 获取非标点
			const opts = await getStandardPoint(categoryId)
			setNonStandardDataMap({
				[value.value]: opts ?? []
			})
		}
	})

	const renderTemplate = useMemoizedFn(
		(data: { machineType?: CONSULT_ORDER_TEMPLATE_TYPE; index: number; sourceId?: string }) => {
			const { machineType, index, sourceId } = data
			if (!machineType) {
				return (
					<Empty
						className={Style['form-list-item-empty']}
						image={Empty.PRESENTED_IMAGE_SIMPLE}
						description="请先选择需要咨询的产品系列"
					/>
				)
			}
			// 没有sourceId，不是二类，只有新建的才显示
			let productionSelectContent
			if (
				machineType !== CONSULT_ORDER_TEMPLATE_TYPE.SECOND &&
				machineType !== CONSULT_ORDER_TEMPLATE_TYPE.SPARE_PARTS
			) {
				productionSelectContent = (
					<Template open={!sourceId}>
						<TitleBar label="产品选型信息" className="mt-64" />
						{genConfigFormItem(productionSelectionFormConfig, index)}
					</Template>
				)
			}
			if (
				machineType === CONSULT_ORDER_TEMPLATE_TYPE.COMMON ||
				machineType === CONSULT_ORDER_TEMPLATE_TYPE.SPARE_PARTS
			) {
				return (
					<>
						{genConfigFormItem(
							commonConsultFormConfig({
								isSpareParts,
								dict,
								nonStandardPointMap: nonStandardDataMap,
								waterMachineData,
								onChangeEnv: v => {
									form.setFieldValue(
										[DELIVERY_CREATE_FORM_LIST_NAME, index, 'usageScenarios'],
										undefined
									)
									form.setFieldValue(
										[DELIVERY_CREATE_FORM_LIST_NAME, index, 'corrosiveSubstances'],
										undefined
									)
									_getWaterMachineUse(v)
								},
								onChangeEnvUsage: v => {
									form.setFieldValue(
										[DELIVERY_CREATE_FORM_LIST_NAME, index, 'corrosiveSubstances'],
										undefined
									)
									_getWaterMachineCorrosive(v)
								},
								idx: index
							}),
							index
						)}
						{productionSelectContent}
					</>
				)
			} else if (machineType === CONSULT_ORDER_TEMPLATE_TYPE.MACHINE) {
				return (
					<>
						{genConfigFormItem(machineConsultFormConfig(dict, index), index)}
						{productionSelectContent}
					</>
				)
			} else if (machineType === CONSULT_ORDER_TEMPLATE_TYPE.SECOND) {
				return genConfigFormItem(secondaryConsultFormConfig(dict, index), index)
			}
		}
	)

	const renderDescription = useMemo(() => {
		if (!HistoryState?.id && !projectDetail) {
			return (
				<div className={Style['create-consult-desc-empty']}>
					<Empty
						className={Style['create-consult-desc-empty-img']}
						styles={{
							image: {
								width: '246px',
								height: '144px',
								marginBottom: 24
							}
						}}
						description="请先选择对应的项目进行编辑"
						image={noData}
					/>
					<Button type="primary" onClick={handleOpenSelectProject}>
						选择项目
					</Button>
				</div>
			)
		}
		return (
			<div className="pl-16 pr-16">
				<Description
					data={projectDetail}
					span={8}
					configList={createOrderInfoConfig(handleOpenSelectProject, dict)}
					ellipsisExclude={['projectCode']}
				/>
				<Col span={24}>
					<Form.Item
						labelCol={{
							style: {
								flex: '0 0 11%'
							}
						}}
						wrapperCol={{
							style: {
								flex: '0 0 89%'
							}
						}}
						required
						name="engineeringDescription"
						label="工程详细说明"
						rules={[
							{
								required: true
							}
						]}
					>
						<Input.TextArea
							showCount
							maxLength={1000}
							placeholder="请填写项目重要性，和把握性分析"
							rows={4}
						/>
					</Form.Item>
				</Col>
			</div>
		)
	}, [projectDetail])

	return (
		<Spin spinning={loading}>
			<div className={Style['create-consult']}>
				<div className={Style['create-consult-content']}>
					<ScrollBar>
						<TitleBar label={'申请信息'}></TitleBar>
						<div style={{ padding: '0 16px', marginLeft: 12, marginBottom: 64 }}>
							<Descriptions column={3} colon={false}  contentStyle={{marginBottom:'8px'}}>
								<Descriptions.Item
									styles={{
										label: {
											color: '#9D9D9D',
											justifyContent: 'right',
											width: 185,
											fontWeight: 'bold'
										}
									}}
									label="咨询单号:"
								>
									{consultData?.code ? consultData?.code : '--'}
								</Descriptions.Item>
								<Descriptions.Item
									styles={{
										label: {
											color: '#9D9D9D',
											justifyContent: 'right',
											width: 185,
											fontWeight: 'bold'
										}
									}}
									label="咨询子单号:"
								>
									{consultData?.consultDeliveryItemVOList?.[0]?.code
										? consultData?.consultDeliveryItemVOList?.map(item => item.code).join(',')
										: '--'}
								</Descriptions.Item>
								<Descriptions.Item
									styles={{
										label: {
											color: '#9D9D9D',
											justifyContent: 'right',
											width: 185,
											fontWeight: 'bold'
										}
									}}
									label="申请人:"
								>
									{HistoryState?.id ? consultData?.applicationPerson ?? '--' : user?.nickname}
								</Descriptions.Item>
								<Descriptions.Item
									styles={{
										label: {
											color: '#9D9D9D',
											justifyContent: 'right',
											width: 185,
											fontWeight: 'bold'
										}
									}}
									label="申请人联系电话:"
								>
									{HistoryState?.id
										? consultData?.applicationPersonPhone ?? '--'
										: user?.mobile ?? '--'}
								</Descriptions.Item>
								<Descriptions.Item
									styles={{
										label: {
											color: '#9D9D9D',
											justifyContent: 'right',
											width: 185,
											fontWeight: 'bold'
										}
									}}
									label="申请时间:"
								>
									{HistoryState?.id
										? dayjs(consultData?.applicationTime).format('YYYY-MM-DD HH:mm:ss') ?? '--'
										: dayjs(new Date()).format('YYYY-MM-DD HH:mm:ss')}
								</Descriptions.Item>
							</Descriptions>
						</div>
						<Form
							colon={false}
							form={form}
							initialValues={{
								consult: [{}]
							}}
							wrapperCol={{ span: 16 }}
							labelCol={{ span: 8 }}
							layout="horizontal"
							className={Style['create-consult-form']}
						>
							<div>
								<TitleBar label="项目信息" />
								{renderDescription}
							</div>

							<Form.Item hidden name="id">
								<Input />
							</Form.Item>
							<Form.Item hidden name="relationId">
								<Input />
							</Form.Item>
							<Form.Item hidden name="opptyProjectId">
								<Input />
							</Form.Item>
							<Form.Item hidden name="code">
								<Input />
							</Form.Item>
							<Form.Item hidden name="consultType">
								<Input />
							</Form.Item>
							<Form.Item hidden name="sourceId">
								<Input />
							</Form.Item>

							<TitleBar label="咨询信息" className="mt-64" />
							<Form.List name={DELIVERY_CREATE_FORM_LIST_NAME}>
								{(data, { add, remove }) => {
									return data.map((v, index) => {
										return (
											<div className={Style['form-list-item']} key={index}>
												<div
													className={cx(Style['form-list-item-title'], {
														[Style['form-list-item-title-even']]: index % 2 === 1
													})}
												>
													咨询卡片{numberToZhDict(index + 1)}
												</div>
												<div className="pt-16 pr-16 pl-16">
													<TitleBar label="产品信息" />
													{genConfigFormItem(
														productInfoFormConfig({
															onChangeCategory: handleChangeCategory,
															cateOptions,
															isReConsult,
															isSpareParts,
															sparePartsDisabled: data?.length > 1
														}),
														index
													)}
													<Form.Item
														noStyle
														shouldUpdate={(prev, next) => {
															return (
																get(prev, [
																	DELIVERY_CREATE_FORM_LIST_NAME,
																	index,
																	'machineType'
																]) !==
																get(next, [
																	DELIVERY_CREATE_FORM_LIST_NAME,
																	index,
																	'machineType'
																])
															)
														}}
													>
														{({ getFieldValue }) => {
															const machineType = getFieldValue([
																DELIVERY_CREATE_FORM_LIST_NAME,
																index,
																'machineType'
															])

															const sourceId = getFieldValue([
																DELIVERY_CREATE_FORM_LIST_NAME,
																index,
																'sourceId'
															])
															const deliveryItemId = getFieldValue([
																DELIVERY_CREATE_FORM_LIST_NAME,
																index,
																'deliveryItemId'
															])
															// 不能删除被驳回且有id的卡片
															const isRejectCard = !!deliveryItemId && isRejectConsult
															return (
																<div className="mt-48">
																	<TitleBar
																		label="咨询内容"
																		style={{ fontSize: 14 }}
																	/>
																	{renderTemplate({
																		machineType: machineType,
																		index,
																		sourceId
																	})}
																	{/* 有sourceId需要回显对应的产品选型信息 */}
																	<Template open={!!sourceId}>
																		<div className="mt-64">
																			<Description
																				data={deliveryReplyData}
																				title="产品选型信息"
																				configList={productSelectInfoConfigList(
																					dict
																				)}
																				span={8}
																				ellipsisExclude={[
																					'selectionReportFile'
																				]}
																			/>
																		</div>
																	</Template>

																	<div className={Style['form-list-item-btn']}>
																		{!isSpareParts && (
																			<Button
																				danger
																				disabled={isRejectCard}
																				onClick={() => {
																					if (data.length === 1) {
																						message.warning(
																							'删除失败，至少需要一个咨询卡片'
																						)
																						return
																					}
																					remove(index)
																				}}
																			>
																				删除
																			</Button>
																		)}
																		{/* <Button
																			disabled={copyDisabled || !!sourceId}
																			type="primary"
																			className="ml-16"
																			onClick={() =>
																				handleCopyFormValue(add, index)
																			}
																		>
																			复制
																		</Button> */}
																		<Template
																			open={
																				data.length - 1 === index &&
																				!isSpareParts
																			}
																		>
																			<Button
																				disabled={
																					(!!sourceId && !isRejectConsult) ||
																					isReConsult // 再次咨询不能新增
																				}
																				type="primary"
																				className="ml-16"
																				onClick={() =>
																					handleCopyFormValue(
																						add,
																						index,
																						true
																					)
																				}
																			>
																				新增
																			</Button>
																		</Template>
																	</div>
																</div>
															)
														}}
													</Form.Item>
												</div>
											</div>
										)
									})
								}}
							</Form.List>
						</Form>
					</ScrollBar>
				</div>
				<ChooseModal
					searchObj={{
						// 自己负责，所协作，的项目数据，且项目状态 !=【草稿|审批中|已驳回|已关闭|已丢标】
						// 260509，增加【已流标|已丢单】
						listTypeList: [1, 2],
						excludeProjectStatusList: [92, 131, 22, 23, 1, 132, 88],
						userId: user.id
					}}
					keyName="id"
					visible={chooseModalData.visible}
					onClose={handleCloseChooseModal}
					onSubmit={(v: any) => handleSelectModalGoods(v, true)}
					title="选择项目"
					type="radio"
					showReset
					schemaList={deliveryProjectSearchSchema}
					columns={deliveryProjectChooseColumn(dict)}
					getList={getUserProjectPageList}
					cancelButtonProps={{
						type: 'primary',
						ghost: true
					}}
				/>
				<CompConfirmModal visible={confirmModalVisible} {...modalData} />
				<div className={Style['create-consult-footer']}>
					<Space size={16}>
						<Button
							onClick={() => {
								reactBus.$emit('closeCurrentPage')
							}}
							variant="outlined"
							color="primary"
						>
							取消
						</Button>
						{/* 有单号的时候不能存草稿 */}
						{!copyDisabled && (
							<Button loading={btnLoading} variant="outlined" color="primary" onClick={handleSaveDraft}>
								存草稿
							</Button>
						)}
						<Button loading={btnLoading} onClick={handleSubmit} type="primary">
							提交
						</Button>
					</Space>
				</div>
			</div>
			<ResultModal
				{...resultData}
				onOk={() => {
					setResultData({ visible: false })
				}}
			/>
		</Spin>
	)
}

export default CreateConsult
