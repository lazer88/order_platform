import useLocation from '@/hooks/use-location'
import { PlusOutlined } from '@/assets/images/icons'
import TitleBar from '@/components/title-bar'
import { IConfirmModalData } from '@/views/finance/price-list/interface'
import { ModalTypeEnum } from '@/views/finance/price-list/modal-type.enum'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { Button, Form, Space, Table } from '@shared/deps/antd'
import { FC, useEffect, useState } from '@shared/deps/react'
import { getPriceCoefficientColumns } from './config'
import { IBasicCommodityItem } from '../../../interface'
import OperateModal from '@/views/finance/price-list/components/operate-modal'
import { PRICE_TYPE_ENUM } from '@/views/finance/price-list/config'
import ViewCoefficientPrice from './components/view-coefficient-price'

import { getCommodityPriceRegionPriceCoeff } from '@/api/finance/price-list'
import { IPriceCoefficient } from './interface'

const Index: FC = () => {
	const [selectedRowCoefficientKeys, setSelectedRowCoefficientKeys] = useState<React.Key[]>([])
	const form = Form.useFormInstance()
	const { state } = useLocation()
	const [modalData, setModalData] = useSetState<IConfirmModalData>({
		visible: false,
		operateType: '',
		id: 0
	})

	const [viewCoefficientModal, setViewCoefficientModal] = useSetState<{
		open: boolean
		initData: IBasicCommodityItem[]
		currentCoefficient: number
	}>({ open: false, initData: [], currentCoefficient: 0 })

	//  查看价格
	const viewCoefficient = useMemoizedFn((index: number) => {
		const currentCoefficient = form.getFieldValue('regionPriceCoeffList')[index]?.coefficient
		const commodityData = form.getFieldValue('commodityPrice')
		setViewCoefficientModal({
			open: true,
			initData: commodityData,
			currentCoefficient: currentCoefficient
		})
	})

	//  编辑回显获取数据
	useEffect(() => {
		if (state?.id) {
			getCoefficientDetails()
		}
	}, [state?.id])

	//  获取价格系数详情
	const getCoefficientDetails = useMemoizedFn(() => {
		getCommodityPriceRegionPriceCoeff({ priceId: state.id }).then(({ data }) => {
			const echoData = data.map((i: IPriceCoefficient) => {
				return { ...i, key: Math.random() }
			})
			form.setFieldsValue({ regionPriceCoeffList: echoData })
		})
	})

	return (
		<div>
			<TitleBar label="设置收货地价格系数" />
			<Form.List name="regionPriceCoeffList">
				{(fields, { add, remove }) => {
					const value = form.getFieldValue('regionPriceCoeffList') ?? []
					return (
						<>
							<div style={{ display: 'flex', justifyContent: 'space-between' }}>
								<Space style={{ marginBottom: '16px' }}>
									<Button type="primary" onClick={() => add({ key: Math.random() })}>
										<PlusOutlined />
										添加地区
									</Button>
									{selectedRowCoefficientKeys.length > 0 && (
										<Button
											type="primary"
											danger
											ghost
											onClick={() => {
												let removeArr: number[] = []
												value.forEach((i: { key: number }, index: number) => {
													if (selectedRowCoefficientKeys.includes(i.key)) {
														removeArr.push(index)
													}
												})
												setModalData({
													num: selectedRowCoefficientKeys.length,
													visible: true,
													operateType: ModalTypeEnum.BATCH_DEL,
													description: '删除地区',
													onConfirm: () => {
														remove(removeArr)
														setSelectedRowCoefficientKeys([])
														setModalData({ visible: false })
													}
												})
											}}
										>
											批量删除
										</Button>
									)}
								</Space>
								{selectedRowCoefficientKeys.length > 0 && (
									<span>已选择{selectedRowCoefficientKeys.length}项</span>
								)}
							</div>
							<Table
								columns={getPriceCoefficientColumns(remove, viewCoefficient)}
								dataSource={value}
								pagination={false}
								rowKey={record => record.key}
								rowSelection={{
									selectedRowKeys: selectedRowCoefficientKeys,
									onChange: (selectedRowKeys: React.Key[]) => {
										setSelectedRowCoefficientKeys(selectedRowKeys)
									}
								}}
							/>
						</>
					)
				}}
			</Form.List>
			<OperateModal
				{...modalData}
				onClose={() => setModalData({ visible: false, operateType: '' })}
				priceType={PRICE_TYPE_ENUM.BASIC}
			/>
			<ViewCoefficientPrice {...viewCoefficientModal} onClose={() => setViewCoefficientModal({ open: false })} />
		</div>
	)
}

export default Index
