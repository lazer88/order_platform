import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import FormRender, { FormInstance, Schema } from '@/components/form-render'
import { CN_BOOLEAN } from '@/const'
import { RangePickerProps } from '@shared/deps/antd'
import dayjs from '@shared/deps/dayjs'
import { useEffect, useRef, useState } from '@shared/deps/react'
import CustomerRange from './components/customer-range'
import CommodityPrice from './components/commodity-price'
import { Button, Space, message } from '@shared/deps/antd'
import modules from './index.module.scss'

import ScrollBar from 'react-custom-scrollbars'
import reactBus from '@/utils/react-bus'
import { createPrice, editPrice, getPriceDetails, getPriceScope, getRelationList } from '@/api/finance/price-list'
import CommodityFailModal from '../../components/commodity-fail-modal'
import { useSetState } from '@shared/deps/ahooks'
import { CommodityItem, IConfirmModalData, IFailModalData } from '../../interface'
import { ModalTypeEnum } from '../../modal-type.enum'
import OperateModal from '../../components/operate-modal'
import { dict, returnFloat } from '../../config'
import lodash from '@shared/deps/lodash'

const Index = () => {
	const formRef = useRef<FormInstance>(null)
	const disabledDate: RangePickerProps['disabledDate'] = current => {
		return current && current < dayjs().subtract(1, 'days').endOf('day')
	}
	const { state } = useLocation()
	const [loading, setLoading] = useState(false)
	const [failModalData, setFailModalData] = useSetState<IFailModalData>({
		visible: false,
		title: '',
		tipTitle: '',
		warnMsg: '',
		tipContext: '',
		failList: [],
		type: 'commodity'
	})
	const [modalData, setModalData] = useSetState<IConfirmModalData>({
		visible: false,
		operateType: '',
		id: 0
	})
	const [delIds, setDelIds] = useState<number[]>([])

	//  编辑时保存删除的商品的id
	const saveDelIds = (ids: number[]) => {
		setDelIds(Array.from(new Set([...delIds, ...ids])))
	}

	const addSchema: Schema = {
		type: 'object',
		column: 4,
		displayType: 'row',
		properties: {
			titleBar1: {
				type: 'string',
				widget: 'titleBar',
				span: 24,
				props: {
					label: '指定价格表'
				}
			},
			name: {
				title: '价格表名称',
				type: 'string',
				span: 12,
				max: 100,
				placeholder: '请输入价格表名称',
				required: true,
				rules: CN_BOOLEAN
			},
			beginTime: {
				title: '开始时间',
				type: 'string',
				span: 6,
				widget: 'datePicker',
				required: true,
				props: {
					disabledDate: disabledDate
				}
			},
			endTime: {
				title: '结束时间',
				type: 'string',
				span: 6,
				widget: 'datePicker',
				required: true,
				rules: [
					{
						validator: (_: any, value: string) => {
							const startVal = new Date(formRef.current?.getValues().beginTime).getTime() / 1000
							const endVal = new Date(value).getTime() / 1000
							if (startVal && endVal && endVal < startVal) {
								throw new Error('结束时间需大于等于开始时间')
							}
							return true
						}
					}
				],
				props: {
					disabledDate: disabledDate
				}
			},
			remark: {
				title: '备注说明',
				type: 'string',
				max: 100,
				span: 24,
				placeholder: '请输入备注说明',
				rules: CN_BOOLEAN
			},
			titleBar2: {
				type: 'string',
				widget: 'titleBar',
				span: 24,
				props: {
					label: '客户范围'
				}
			},
			customerScopeConfig: {
				title: '适用客户',
				type: 'number',
				default: '2',
				widget: 'radio',
				props: {
					options: dict.map.commodity_price_customer_scope_config
				}
			},
			customerRange: {
				title: '',
				type: 'html',
				span: 24,
				fieldCol: 24,
				dependencies: ['customerScopeConfig'],
				widget: 'CustomerRange'
			},
			titleBar3: {
				type: 'html',
				widget: 'titleBar',
				span: 24,
				props: {
					label: '商品价格'
				}
			},
			commodityPrice: {
				title: '',
				type: 'html',
				span: 24,
				fieldCol: 24,
				widget: 'CommodityPrice',
				props: {
					saveDelIds: saveDelIds
				}
			}
		}
	}

	useEffect(() => {
		if (state?.id) {
			getDetails()
			getCommodityEcho()
			getCustomerEcho()
		}
	}, [state?.id])

	useEffect(() => {
		if (state?.commodityData?.length > 0) {
			importData()
		}
	}, [state?.commodityData])

	//  导入数据
	const importData = () => {
		console.log(state)
		const commodityData = state?.commodityData.map(
			(i: {
				categoryPathName: string
				commodityModel: string
				commodityCode: string
				commodityId: number
				specifiedPoint: number
				specifiedUnitPrice: number
				productionCodeId: number
				standardPrice: number
			}) => {
				return {
					...i,
					category: i.categoryPathName,
					model: i.commodityModel,
					code: i.commodityCode,
					id: i.commodityId,
					...(state?.specifiedTypeConfig === '4'
						? {
								specifiedPoint: returnFloat(lodash.round(Math.abs(i.specifiedPoint ?? 0), 2)),
								specifiedUnitPrice: returnFloat(
									lodash.round(i.standardPrice * (1 + i.specifiedPoint / 100), 2)
								),
								sign: Number(i.specifiedPoint) > 0 ? 1 : 2
						  }
						: {
								specifiedPoint: returnFloat(
									lodash.round(Math.abs((i.specifiedUnitPrice / i.standardPrice - 1) * 100), 2)
								),
								specifiedUnitPrice: returnFloat(lodash.round(Math.abs(i.specifiedUnitPrice ?? 0), 2)),
								sign: Number((i.specifiedUnitPrice / i.standardPrice - 1) * 100) > 0 ? 1 : 2
						  }),

					key: `${i.commodityId}+${i.productionCodeId}`
				}
			}
		)
		formRef.current?.setValues({
			commodityPrice: commodityData,
			specifiedTypeConfig: state?.specifiedTypeConfig === '4' ? '1' : '2',
			productLineValue: state?.productLineValue
		})
	}

	//  编辑回显
	const getDetails = () => {
		getPriceDetails({
			priceId: state.id,
			type: 3
		}).then(({ data }) => {
			console.log(data)
			formRef.current?.setValues({
				beginTime: dayjs(data.beginTime).format('YYYY-MM-DD'),
				customerScopeConfig: `${data.customerScopeConfig}`,
				endTime: dayjs(data.endTime).format('YYYY-MM-DD'),
				name: data.name,
				productLineValue: data.productLineValue,
				remark: data.remark,
				specifiedTypeConfig: `${data.specifiedTypeConfig}`
			})
		})
	}

	//  商品回显
	const getCommodityEcho = () => {
		getRelationList({ priceId: state.id, type: 3, size: -1 }).then(({ data }) => {
			const { records } = data
			const commodityData = records.map((i: CommodityItem) => {
				return {
					...i,
					standardPrice: i.price,
					specifiedPoint: returnFloat(lodash.round(Math.abs(i.specifiedPoint ?? 0), 2)),
					specifiedUnitPrice: returnFloat(lodash.round(i.specifiedUnitPrice ?? 0, 2)),
					sign: Number(i.specifiedPoint) > 0 ? 1 : 2,
					key: `${i.id}+${i.productionCodeId}`
				}
			})
			formRef.current?.setValues({
				commodityPrice: commodityData
			})
		})
	}

	//  客户回显
	const getCustomerEcho = () => {
		getPriceScope(state.id).then(({ data }) => {
			const customerData = data.map((i: { channelOutletsId: number; channelOutletsName: string }) => {
				return { id: i.channelOutletsId, name: i.channelOutletsName }
			})
			formRef.current?.setValues({
				customerRange: customerData
			})
		})
	}

	//  提交
	const submit = () => {
		formRef.current?.validateFields().then(res => {
			console.log(res)
			if (!(res.customerRange?.length > 0) && res.customerScopeConfig === '2')
				return message.error('请选择客户范围')
			if (
				res.commodityPrice.some((i: { specifiedPoint: string }) => {
					return !i.specifiedPoint
				})
			)
				return message.error('请输入点位')
			if (
				res.commodityPrice.some((i: { specifiedUnitPrice: string }) => {
					return !i.specifiedUnitPrice
				})
			)
				return message.error('请输入单价')
			if (state?.id) {
				const commodityData = res.commodityPrice.map((i: CommodityItem) => {
					return {
						...i,
						commodityId: i.id,
						id: i.relationId || null,
						specifiedPoint:
							i.sign === 1
								? i.specifiedPoint
								: returnFloat(lodash.round(0 - Number(i.specifiedPoint), 2)),
						productionCodeId: i.productionCodeId
					}
				})
				const params = {
					name: res.name,
					beginTime: res.beginTime ? new Date(res.beginTime).getTime() : '',
					endTime: res.endTime ? new Date(res.endTime).getTime() : '',
					remark: res?.remark,
					commodityPriceRelationCreatedOrUpdatedDTOList: commodityData,
					type: 3,
					productLineValue: res.productLineValue,
					specifiedTypeConfig: res.specifiedTypeConfig,
					customerScopeConfig: res.customerScopeConfig,
					channelIdList:
						res.customerScopeConfig === '2' ? res.customerRange.map((i: { id: number }) => i.id) : [],
					commodityPriceRelationDeletedIdList: delIds
				}
				console.log(params)
				setLoading(true)
				editPrice({ ...params, id: state?.id })
					.then(({ data }) => {
						console.log(data)
						if (data.result) {
							message.success('编辑指定价格表成功')
							close()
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
								type:
									data.commodityFailList && data.commodityFailList.length > 0
										? 'commodity'
										: 'customer'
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
			} else {
				const commodityData = res.commodityPrice.map(
					(i: { specifiedPoint: string; sign: number; id: number }) => {
						return {
							...i,
							commodityId: i.id,
							specifiedPoint:
								i.sign === 1
									? i.specifiedPoint
									: returnFloat(lodash.round(0 - Number(i.specifiedPoint), 2))
						}
					}
				)
				const params = {
					name: res.name,
					beginTime: res.beginTime ? new Date(res.beginTime).getTime() : '',
					endTime: res.endTime ? new Date(res.endTime).getTime() : '',
					remark: res?.remark,
					commodityPriceRelationCreatedOrUpdatedDTOList: commodityData,
					type: 3,
					productLineValue: res.productLineValue,
					specifiedTypeConfig: res.specifiedTypeConfig,
					customerScopeConfig: res.customerScopeConfig,
					channelIdList:
						res.customerScopeConfig === '2' ? res.customerRange.map((i: { id: number }) => i.id) : []
				}
				console.log(params)
				// return
				createPrice(params)
					.then(({ data }) => {
						console.log(data)
						if (data.result) {
							message.success('新增指定价格表成功')
							close()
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
								type:
									data.commodityFailList && data.commodityFailList.length > 0
										? 'commodity'
										: 'customer'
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
		})
	}

	const close = () => {
		reactBus.$emit('closeCurrentPage', { to: '/finance/price-list' })
	}

	return (
		<>
			<ScrollBar autoHide style={{ width: 'calc(100% - 10px)', height: 'calc(100vh - 196px)' }}>
				<FormRender
					schema={addSchema}
					ref={formRef}
					labelWidth={100}
					widgets={{ CustomerRange, CommodityPrice }}
				></FormRender>
			</ScrollBar>
			<div className={modules['bottom-bth']}>
				<Space>
					<Button onClick={close} type="primary" ghost>
						取消
					</Button>
					<Button type="primary" onClick={submit} loading={loading}>
						保存
					</Button>
				</Space>
			</div>
			<CommodityFailModal {...failModalData} onCancel={() => setFailModalData({ visible: false })} />
			<OperateModal
				{...modalData}
				onClose={() => setModalData({ visible: false, operateType: '' })}
				priceType={3}
			/>
		</>
	)
}

export default Index
