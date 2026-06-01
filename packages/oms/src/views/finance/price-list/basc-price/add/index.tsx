import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import FormRender from '@/components/form-render'
import { ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import React, { useState, useRef, useEffect } from '@shared/deps/react'
import type { FormInstance } from '@shared/deps/form-render'
import { Button, Form, Space, message } from '@shared/deps/antd'
import TitleBar from '@/components/title-bar'
import modules from './index.module.scss'

import dayjs from '@shared/deps/dayjs'
import ScrollBar from 'react-custom-scrollbars'
import { useMemoizedFn, useMount, useSetState } from '@shared/deps/ahooks'
import { createPrice, editPrice, getAuthorizationCategoryTree, getPriceDetails } from '@/api/finance/price-list'
import CommodityFailModal from '../../components/commodity-fail-modal'
import OperateModal from '../../components/operate-modal'
import { ModalTypeEnum } from '../../modal-type.enum'
import reactBus from '@/utils/react-bus'
import { IConfirmModalData, IFailModalData } from '../../interface'
import { IBasicCommodityItem } from '../interface'
import { PRICE_TYPE_ENUM } from '../../config'
import CustomerScope from './components/customer-scope'
import CommodityPrice from './components/commodity-price'
import SetPriceCoefficient from './components/set-price-coefficient'
import { getAddSchema } from './config'
import { ICustomerData } from './components/customer-scope/interface'

const Index = () => {
	const formRef = useRef<FormInstance>(null)
	const commodityPirceRef = useRef<any>(null)
	const [form] = Form.useForm()
	const { state } = useLocation()
	const navigate = useNavigate()
	const [cateOptions, setCateOptions] = useState([])
	const [modalData, setModalData] = useSetState<IConfirmModalData>({
		visible: false,
		operateType: '',
		id: 0
	})
	const [loading, setLoading] = useState(false)
	const [productLine, setProductLine] = useState(0)
	const [failModalData, setFailModalData] = useSetState<IFailModalData>({
		visible: false,
		title: '',
		tipTitle: '',
		warnMsg: '',
		tipContext: '',
		failList: [],
		type: 'commodity'
	})
	const [businessClassification, setBusinessClassification] = useState(state?.businessClassification)

	useMount(() => {
		getCateData()
	})

	const getCateData = async () => {
		const res = await getAuthorizationCategoryTree()
		setCateOptions(res.data)
	}

	//  新增/编辑
	const save = async () => {
		const result: any = await Promise.all([formRef.current?.validateFields(), form.validateFields()])
		const [infoFormData, commodityFormData] = result
		const { commodityPrice, regionPriceCoeffList, customerScope } = commodityFormData ?? {}
		if (!commodityPrice || commodityPrice?.length === 0) return message.error('请选择商品')
		if (
			commodityPrice?.some((i: IBasicCommodityItem) => {
				return businessClassification === 2 ? !i.price || !i.purchasePrice : !i.price
			})
		)
			return message.error('请输入价格') //  表单校验没法校验非当前分页数据
		if (businessClassification === 2 && (!regionPriceCoeffList || regionPriceCoeffList?.length === 0)) {
			return message.error('至少填写一行收货地价格系数')
		}
		//  商品明细
		const commodityData = commodityPrice.map((item: IBasicCommodityItem) => {
			return {
				commodityId: item.id,
				price: Number(item.price).toFixed(2),
				productionCodeId: item.productionCodeId,
				pricingCode: item.pricingCode,
				...(businessClassification === 2 ? { purchasePrice: Number(item.purchasePrice).toFixed(2) } : {}),
				...(state?.id ? { id: item.relationId || null } : {})
			}
		})
		const delIds = Array.from(
			new Set(commodityPirceRef.current.delIds.filter((i: number) => typeof i === 'number'))
		)

		//  客户范围价格设置
		let priceConfigList: {
			channelId: number
			commodityId: number
			productionCodeId: number
			isPriceVisible?: number
			directOrder?: number
			coefficient?: number
		}[] = []
		customerScope?.forEach((i: ICustomerData) => {
			i.priceConfigList.forEach(j => {
				const { id: channelId } = i
				const { commodityId, productionCodeId, isPriceVisible, directOrder, coefficient } = j
				priceConfigList.push({
					channelId,
					commodityId,
					productionCodeId,
					isPriceVisible,
					directOrder,
					coefficient
				})
			})
		})
		const channelIdList = customerScope.map((i: ICustomerData) => i.id)
		const params = {
			name: infoFormData?.priceName,
			beginTime: infoFormData?.startTime ? new Date(infoFormData.startTime).getTime() : '',
			endTime: infoFormData?.endTime ? new Date(infoFormData.endTime).getTime() : '',
			remark: infoFormData?.remark,
			commodityPriceRelationCreatedOrUpdatedDTOList: commodityData,
			type: PRICE_TYPE_ENUM.BASIC,
			productLineValue: state?.id ? productLine : commodityPirceRef.current?.selectedProdect,
			businessClassification: businessClassification === 2 ? 2 : 1,
			...(state?.id ? { commodityPriceRelationDeletedIdList: delIds } : {}),
			...(businessClassification === 2
				? {
						regionPriceCoeffList: commodityFormData?.regionPriceCoeffList?.map(
							(i: { coefficient: number; regionCodeList: number[] }) => {
								return { coefficient: i.coefficient, regionCodeList: i.regionCodeList }
							}
						)
				  }
				: {}),
			customerScopeConfig: 2,
			priceConfigList,
			channelIdList
		}
		setLoading(true)
		if (state?.id) {
			// 编辑
			editPrice({ ...params, id: state?.id })
				.then(({ data }) => {
					if (data.result) {
						message.success('编辑基准价格表成功')
						reactBus.$emit('closeCurrentPage')
						navigate('/finance/price-list')
					} else {
						const applicationScopeFailList = data?.applicationScopeFailList?.map(
							(i: any, index: number) => {
								return { ...i, key: index }
							}
						)
						const failList = data.commodityFailList || applicationScopeFailList
						setFailModalData({
							visible: true,
							tipTitle: '新增价格表',
							tipContext: data.failMsg,
							warnMsg: '操作失败，请检查！',
							failList: failList,
							type: data.commodityFailList && data.commodityFailList.length > 0 ? 'commodity' : 'customer'
						})
					}
				})
				.catch(err => {
					if (err.response?.data?.popupType == 2) {
						setModalData({
							failData: { type: '编辑', context: err.response.data.msg },
							visible: true,
							operateType: ModalTypeEnum.OPERATE_FAIL
						})
					}
				})
				.finally(() => {
					setLoading(false)
				})
		} else {
			//  新增
			createPrice(params)
				.then(({ data }) => {
					if (data.result) {
						message.success('新增基准价格表成功')
						reactBus.$emit('closeCurrentPage')
						navigate('/finance/price-list')
					} else {
						const applicationScopeFailList = data?.applicationScopeFailList?.map(
							(i: any, index: number) => {
								return { ...i, key: index }
							}
						)
						const failList = data.commodityFailList || applicationScopeFailList
						setFailModalData({
							visible: true,
							tipTitle: '新增价格表',
							tipContext: data.failMsg,
							warnMsg: '操作失败，请检查！',
							failList: failList,
							type: data.commodityFailList && data.commodityFailList.length > 0 ? 'commodity' : 'customer'
						})
					}
				})
				.catch(err => {
					if (err.response?.data?.popupType == 2) {
						setModalData({
							failData: { type: '新增', context: err.response.data.msg },
							visible: true,
							operateType: ModalTypeEnum.OPERATE_FAIL
						})
					}
				})
				.finally(() => {
					setLoading(false)
				})
		}
	}

	useEffect(() => {
		if (state?.id) {
			getDetails()
		}
	}, [state?.id])

	//  编辑回显
	const getDetails = useMemoizedFn(() => {
		getPriceDetails({
			priceId: state.id,
			type: PRICE_TYPE_ENUM.BASIC
		}).then((res: any) => {
			if (res.code == '00000') {
				formRef.current?.setValues({
					priceName: res.data.name,
					startTime: dayjs(res.data.beginTime).format('YYYY-MM-DD'),
					endTime: dayjs(res.data.endTime).format('YYYY-MM-DD'),
					remark: res.data.remark
				})
				setProductLine(res.data.productLineValue)
				setBusinessClassification(res.data.businessClassification)
			}
		})
	})

	const close = useMemoizedFn(() => {
		reactBus.$emit('closeCurrentPage', { to: '/finance/price-list' })
	})

	return (
		<>
			<ScrollBar autoHide style={{ width: 'calc(100% - 10px)', height: 'calc(100vh - 196px)' }}>
				<TitleBar label="基准价格表" />
				<div style={{ marginBottom: '16px' }}>
					<FormRender
						ref={formRef}
						schema={getAddSchema(formRef)}
						labelWidth={100}
						colon={false}
					></FormRender>
				</div>
				<Form form={form}>
					<CustomerScope />
					<CommodityPrice
						businessClassification={businessClassification}
						cateOptions={cateOptions}
						productLine={productLine}
						ref={commodityPirceRef}
					/>
					{businessClassification === 2 && <SetPriceCoefficient />}
				</Form>
			</ScrollBar>
			<div className={modules['bottom-bth']}>
				<Space size={16}>
					<Button onClick={close} type="primary" ghost>
						取消
					</Button>
					<Button type="primary" onClick={save} loading={loading}>
						保存
					</Button>
				</Space>
			</div>
			<CommodityFailModal {...failModalData} onCancel={() => setFailModalData({ visible: false })} />
			<OperateModal
				{...modalData}
				onClose={() => setModalData({ visible: false, operateType: '' })}
				priceType={PRICE_TYPE_ENUM.BASIC}
			/>
		</>
	)
}

export default Index
