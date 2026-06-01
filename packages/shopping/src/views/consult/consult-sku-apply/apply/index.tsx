import useLocation from '@/hooks/use-location'
import React, { useRef, useState } from 'react'
import Detail from '@shared/src/views/consult-sku/approval/components/children'

import { Button } from '@shared/deps/antd'
import style from './index.module.scss'
import { TSkuDetail } from '@shared/src/views/consult-sku/approval/components/interface'
import { submitSkuCodeApply } from '@/api/consult/sku-consult'
import { message } from 'antd/lib'
import reactBus from '@/utils/react-bus'
import MyModal, { ModalState } from '@/views/order-center/order/components/my-modal'
import { useBoolean, useSetState } from '@shared/deps/ahooks'
import { FormInstance } from 'antd'

export default function index() {
	const { state } = useLocation()
	const ref = useRef<{ getDetail: () => Partial<TSkuDetail> | undefined; form: FormInstance<any> }>()
	const [modal_obj, setModal_obj] = useSetState<ModalState>({
		title: '提交失败',
		closeButtonProps: { show: false },
		okButtonProps: { value: '确定' },
		open: false,
		loading: false,
		contTxt: undefined,
		children: <></>
	}) // 提交错误后的提示弹窗
	const [loading, setLoading] = useState(false)
	console.log(state)
	const submit = async () => {
		let detail = ref?.current?.getDetail()
		let form = ref?.current?.form
		console.log(detail, form)
		if (state?.isToolApply && detail?.commercialToolCommodityListVOList) {
			let formData = await form?.validateFields()
			console.log(formData)

			detail.commercialToolCommodityListVOList = detail.commercialToolCommodityListVOList?.map(v => ({
				...v,
				applyQty: formData?.tool?.find((val: { id: number }) => val.id == v.id)?.applyQty
			}))
		}
		let params = {
			secondCommodityListDTOList: state?.isErleiApply
				? detail?.secondCommodityListVOList?.map(v => ({ ...v, id: null, consultCommodityListId: v.id }))
				: null,
			commercialToolCommodityListDTOList: state?.isToolApply
				? detail?.commercialToolCommodityListVOList?.map(v => ({
						...v,
						id: null,
						consultCommodityListId: v.id
				  }))
				: null,
			consultId: state?.id,
			consultProjectId: state?.consultProjectId,
			consultType: state?.consultType,
			consultItemId: detail?.consultItemId
		}

		try {
			setLoading(true)
			let res: any = await submitSkuCodeApply(params)
			setLoading(false)

			if (res.data?.resultFlag) {
				message.success('成品码申请成功！')
				reactBus.$emit('closeCurrentPage')
			} else if (res.data?.failedCommodityList?.length) {
				setModal_obj({
					title: '提交失败',
					open: true,
					loading: false,
					width: 500,
					contTxt: {
						txt: `提交失败`,
						warn: `以商品已存在成品码，请移除后重新提交`,
						list: res.data?.failedCommodityList,
						columns: [
							{
								width: 70,
								title: '序号',
								dataIndex: 'key',
								render: (text: string, record: any, index: number) => <>{index + 1}</>
							},
							{
								title: '商品型号',
								dataIndex: 'commodityModel'
							}
						]
					}
				})
			}
		} catch (error: any) {
			console.log(error)
			setLoading(false)
			setModal_obj({
				title: '操作失败',
				width: 400,
				open: true,
				contTxt: {
					title: '提交失败',
					txt: error?.msg,
					warn: `无法操作，请进行检查！`
				}
			})
		}
	}
	return (
		<div style={{ position: 'relative' }}>
			<div style={{ paddingBottom: '60px' }}>
				<Detail ref={ref} {...state}></Detail>
			</div>
			<div className={style.tool}>
				<Button style={{ marginRight: '10px' }} onClick={() => reactBus.$emit('closeCurrentPage')}>
					取消
				</Button>
				<Button type="primary" onClick={submit} loading={loading}>
					提交
				</Button>
			</div>
			<MyModal
				onCancel={() => {
					setModal_obj({ open: false })
				}}
				closable
				width={360}
				{...modal_obj}
				onOk={() => setModal_obj({ open: false })}
			></MyModal>
		</div>
	)
}
