import useLocation from '@/hooks/use-location'
import { WidgetProps } from '@/components/form-render'
import { Button, ConfigProvider, Table, Typography } from '@shared/deps/antd'
import { useEffect, useRef, useState } from '@shared/deps/react'
import { ISelfReceiveTable, TypeDeliveryType } from './interface'
import { BthName, columnsConfig } from './config'
import SelfReceiveModal from './modal/self-receive-modal'
import WareHouseModal from './modal/warehouse-modal'
import {
	getDeliveryList,
	getExternalWarehouseRecentConfig,
	getSalesCompanyWarehouseRecentConfig,
	getSelfList
} from '@/api/send-out-goods/send-order/add'

import { useEye } from './use-eye'

interface Props extends Omit<WidgetProps, 'value'> {
	deliveryType: TypeDeliveryType
	value?: ISelfReceiveTable[]
}

const Index = (props: Props) => {
	const { deliveryType } = props
	// const [openModal, setOpenModal] = useState<boolean>(false)
	const [selfReceiveOpen, setSelfReceiveOpen] = useState(false)
	const [warehouseOpen, setWarehouseOpen] = useState(false)
	const [loading, setLoading] = useState(false)
	const { state } = useLocation()
	const isInitialized = useRef(state?.deliveryId ? false : true)
    const [eyeOpen, EyeWrapper] = useEye()
	const emptyButton = () => {
		return <Typography.Link onClick={() => openModal(deliveryType)}>+ {BthName[deliveryType]}</Typography.Link>
	}

	useEffect(() => {
		if (!isInitialized.current) {
			isInitialized.current = true
			return
		}
		getDefaultData(deliveryType)
	}, [deliveryType])

	const getDefaultData = (deliveryType: TypeDeliveryType) => {
		switch (deliveryType) {
			case '1':
				getRecentSalesCompanyWarehouse()
				break
			case '2':
				getReceiveDefaultData()
				break
			case '3':
				getSelfDefaultData()
				break
			case '4':
				getRecentExternalWarehouse()
				break
			case '6':
				getSelfDefaultData()
				break
			default:
				break
		}
	}

	//  获取默认自提人
	const getSelfDefaultData = () => {
		setLoading(true)
		getSelfList({})
			.then((res: any) => {
				//  与提交发货单时的字段名称不同，需要转换
				const defaultData = res.data
					.filter((i: { isDefault: 1 | 2 }) => i.isDefault === 1)
					.map((i: { name: string; mobilePhone: string }) => {
						return { ...i, consigneeName: i.name, consigneePhoneNumber: i.mobilePhone }
					})
				props.onChange(defaultData)
			})
			.catch(() => {
				props.onChange([])
			})
			.finally(() => {
				setLoading(false)
			})
	}

	//  获取默认收货人
	const getReceiveDefaultData = () => {
		setLoading(true)
		getDeliveryList({})
			.then((res: any) => {
				//  与提交发货单时的字段名称不同，需要转换
				const defaultData = res.data
					.filter((i: { isDefault: 1 | 2; idCardNumber: string }) => i.isDefault === 1 && i.idCardNumber)
					.map((i: { name: string; mobilePhone: string }) => {
						return { ...i, consigneeName: i.name, consigneePhoneNumber: i.mobilePhone }
					})
				props.onChange(defaultData)
			})
			.catch(() => {
				props.onChange([])
			})
			.finally(() => {
				setLoading(false)
			})
	}

	//  按照授权时间取最近授权的销司小库配置数据
	const getRecentSalesCompanyWarehouse = () => {
		setLoading(true)
		getSalesCompanyWarehouseRecentConfig()
			.then(({ data }) => {
				props.onChange([{ ...data, companyWarehouseCode: data?.warehouseCode }]) //  列表返回字段和修改回填返回名称不同，需要转换
			})
			.catch(() => {
				props.onChange([])
			})
			.finally(() => {
				setLoading(false)
			})
	}

	// 按授权时间获取最近授权给销司的外仓
	const getRecentExternalWarehouse = () => {
		setLoading(true)
		getExternalWarehouseRecentConfig()
			.then(({ data }) => {
				props.onChange(
					[data].map(i => {
						return { ...i, externalWarehouseCode: i.warehouseCode, externalWarehouseName: i.warehouseName }
					})
				)
			})
			.catch(() => {
				props.onChange([])
			})
			.finally(() => {
				setLoading(false)
			})
	}

	const openModal = (deliveryType: TypeDeliveryType) => {
		switch (deliveryType) {
			case '1':
				setSelfReceiveOpen(true)
				break
			case '2':
				setSelfReceiveOpen(true)
				break
			case '3':
				setSelfReceiveOpen(true)
				break
			case '4':
				setWarehouseOpen(true)
				break
			case '6':
				setSelfReceiveOpen(true)
				break
			default:
				break
		}
	}

	const onConfirm = (data: ISelfReceiveTable[]) => {
		props.onChange(
			data?.map(i => {
				return { ...i, companyWarehouseCode: i?.warehouseCode } //  列表返回字段和修改回填返回名称不同，需要转换
			})
		)
	}

	return (
		<div style={{ width: '100%' }}>
			<Button type="primary" style={{ marginBottom: '16px' }} onClick={() => openModal(deliveryType)}>
				{BthName[deliveryType]}
			</Button>
			{EyeWrapper}
			<ConfigProvider renderEmpty={emptyButton}>
				<Table
					columns={columnsConfig(deliveryType, eyeOpen)}
					dataSource={props.value}
					rowKey="id"
					pagination={false}
					loading={loading}
				></Table>
			</ConfigProvider>
			<SelfReceiveModal
				deliveryType={deliveryType}
				open={selfReceiveOpen}
				onClose={() => setSelfReceiveOpen(false)}
				selectedId={props?.value?.[0]?.id || 0}
				onConfirm={onConfirm}
			/>
			<WareHouseModal
				open={warehouseOpen}
				onClose={() => setWarehouseOpen(false)}
				selectedId={props?.value?.[0]?.id || 0}
				onConfirm={onConfirm}
			/>
		</div>
	)
}

export default Index
