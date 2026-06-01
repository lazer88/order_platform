import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import FormRender, { FormInstance } from '@/components/form-render'
import { BASE_PATH, toPath, stripPath } from '@/const'
import { FC, useEffect, useRef, useState } from 'react'
import { getSchema } from './config'
import CommodityList from './components/commodity-list'
import ScrollBar from '@/components/scroll-bar'
import { Button, message, Space } from 'antd'
import style from './index.module.scss'

import { useDebounceFn, useMemoizedFn, useSetState } from 'ahooks'
import { getDeliveryCancelApplyInfo, submitDeliveryCancelApply } from '@/api/send-out-goods/send-order/cancel-delivery'
import { pick } from 'lodash'
import ResultModal, { IProps } from '@/components/result-modal'
import ConfirmModal, { ConfirmProps } from '@/components/confirm-modal'
import reactBus from '@/utils/react-bus'

const Index: FC = () => {
	const formRef = useRef<FormInstance>(null)
	const navigate = useNavigate()
	const { state }: { state?: { id: number } } = useLocation()
	const [modalData, setModalData] = useSetState<ConfirmProps>({ visible: false, title: '', description: '' })
	const [loading, setLoading] = useState(false)
	const [resultData, setResultData] = useState<Omit<IProps, 'onOk'>>({
		visible: false,
		single: true,
		tableColumns: [
			{
				title: '明细行行号',
				dataIndex: 'orderDeliveryPlanItemCode',
				render: (v: any) => v ?? '--'
			},
			{
				title: '商品编码',
				dataIndex: 'commodityCode',
				render: (v: any) => v ?? '--'
			},
			{
				title: '错误原因',
				dataIndex: 'errorMessage',
				render: (v: any) => v ?? '--'
			}
		],
		warnMsg: '以下订单明细行不能进行取消，请调整后再提交',
		title: '提交失败'
	})

	const getDeliveryInfo = useMemoizedFn(() => {
		if (!state?.id) {
			return
		}
		getDeliveryCancelApplyInfo(state?.id).then(res => {
			if (res.code == '00000') {
				const deliveryInfoType = res.data.deliveryInfoType
				const list = res.data.orderdeliveryPlanItemDTOList?.map(i => {
					return {
						...i,
						// 外仓单需要默认回填，且不能修改 -> 所有单默认回填，且不能修改
						applyCancelQty: i.canCanceledQty,
						deliveryInfoType
					}
				})
				formRef.current?.setValues({
					createdByName: res.data.createdByName,
					orderdeliveryPlanItemDTOList: list
				})
			}
		})
	})

	useEffect(() => {
		if (state?.id) {
			getDeliveryInfo()
		}
	}, [state?.id])

	const { run: onSubmit } = useDebounceFn(
		async () => {
			if (loading) {
				return
			}
			const values = await formRef.current?.validateFields()
			if (!values) {
				return
			}
			const data: Record<string, any> = {
				orderDeliveryInfoId: state?.id,
				reason: values.reason
			}
			data.orderFileDTO = values.file.map((i: any) => {
				return {
					// ...i,
					ossUrl: i.src,
					name: i.name,
					id: i.id,
					size: i.size
				}
			})?.[0]
			data.orderdeliveryPlanItemDTOList = values?.orderdeliveryPlanItemDTOList?.map((i: any) => {
				return {
					...pick(i, ['id', 'applyCancelQty'])
				}
			})
			setLoading(true)
			submitDeliveryCancelApply(data)
				.then(res => {
					if (res.code == '00000') {
						const data = res.data
						if (data.resultDTOList?.length) {
							setResultData({
								...resultData,
								visible: true,
								failList: data.resultDTOList
							})
							return
						}
						if (data.errorMessage) {
							setModalData({
								title: '操作失败',
								visible: true,
								description: '提交失败',
								content: data.errorMessage,
								warningMsg: '无法操作，请进行检查！',
								footer: [
									<Button type="primary" onClick={() => setModalData({ visible: false })}>
										确定
									</Button>
								]
							})
							return
						}
						message.success('已提交申请')
						navigate('/send-out-goods/cancel-delivery')
					}
				})
				.catch(e => {
					const data = e?.response?.data ?? e?.data
					if (data?.popupType === 2) {
						setModalData({
							title: '操作失败',
							visible: true,
							description: '提交失败',
							content: data.msg,
							warningMsg: '无法操作，请进行检查！',
							footer: [
								<Button type="primary" onClick={() => setModalData({ visible: false })}>
									确定
								</Button>
							]
						})
					}
				})
				.finally(() => {
					setLoading(false)
				})
		},
		{ wait: 300, leading: true }
	)

	return (
		<div>
			<ScrollBar style={{ width: 'calc(100% - 10px)', height: 'calc(var(--content-scroll-height) - 48px)' }}>
				<FormRender ref={formRef} schema={getSchema()} widgets={{ CommodityList }}></FormRender>
			</ScrollBar>
			<div className={style['submit-bottom']}>
				<Space>
					<Button
						type="primary"
						ghost
						onClick={() => {
							reactBus.$emit('closeCurrentPage')
						}}
					>
						取消
					</Button>
					<Button loading={loading} type="primary" onClick={onSubmit}>
						提交
					</Button>
				</Space>
			</div>
			<ResultModal
				{...resultData}
				onOk={() => {
					setResultData({ ...resultData, visible: false })
				}}
			/>
			<ConfirmModal {...modalData} onCancel={() => setModalData({ visible: false })} />
		</div>
	)
}
export default Index
