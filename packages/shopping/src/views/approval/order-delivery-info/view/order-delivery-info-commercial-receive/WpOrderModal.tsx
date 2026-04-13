import React, { useState } from 'react'
import { Modal, Popover, Space, Typography } from 'antd'
import { EyeInvisibleOutlined, EyeOutlined, InfoCircleOutlined } from '@ant-design/icons'
import TitleBar from '@/components/title-bar'

interface WpOrderModalProps {
	wpOrderCode: string
	wpOrderMappingDTO: any
	isTheSameAddress: boolean
	isHqFulfillment: boolean // To determine if we show the column value and warning icon at all
}

const WpOrderModal: React.FC<WpOrderModalProps> = ({
	wpOrderCode,
	wpOrderMappingDTO,
	isTheSameAddress,
	isHqFulfillment
}) => {
	const [eyeOpen, setEyeOpen] = useState(false)
	const [modalVisible, setModalVisible] = useState(false)

	if (!isHqFulfillment) {
		return <span>--</span>
	}

	if (!wpOrderCode) {
		return <span>--</span>
	}

	const {
		consignee,
		provinceName,
		cityName,
		areaName,
		streetName,
		detailedAddress,
		mobile,
		consignerName,
		consignerMobile,
		identityCode,
		licensePlate,
		deliveryType
	} = wpOrderMappingDTO || {}

	// Determine if it's self-pickup based on deliveryType or presence of self-pickup fields
	const isSelfPickup =
		deliveryType === 1 ||
		deliveryType === '1' ||
		(!deliveryType && (consignerName || identityCode || licensePlate))

	const address = `${provinceName ?? ''}${cityName ?? ''}${areaName ?? ''}${streetName ?? ''}${
		detailedAddress ?? ''
	}`

	// Masking functions
	const maskPhone = (phone: string) => {
		if (!phone) return '--'
		return phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2')
	}

	const maskIdCard = (id: string) => {
		if (!id) return '--'
		return id.length > 8 ? id.substring(0, 3) + '****' + id.substring(id.length - 3) : '****'
	}

	const maskLicense = (license: string) => {
		if (!license) return '--'
		return license.length > 4 ? license.substring(0, 2) + '**' + license.substring(license.length - 3) : '**'
	}

	const maskAddress = (addr: string) => {
		if (!addr) return '--'
		return addr.length > 6 ? addr.substring(0, addr.length - 4) + '****' : '****'
	}

	const maskName = (name: string) => {
		if (!name) return '--'
		if (name.length <= 2) return name.substring(0, 1) + '*'
		return name.substring(0, 1) + '*'.repeat(name.length - 2) + name.substring(name.length - 1)
	}

	const renderContent = () => {
		return (
			<div style={{ width: '100%' }}>
				<div style={{ padding: '0' }}>
					<TitleBar
						style={{ marginBottom: 16 }}
						label={
							<div style={{ display: 'flex', alignItems: 'center' }}>
								<span style={{ fontWeight: 'bold', marginRight: 8 }}>收货人信息</span>
								<span
									style={{ cursor: 'pointer', color: '#888', fontSize: 16, fontWeight: 'normal' }}
									onClick={() => setEyeOpen(!eyeOpen)}
								>
									{eyeOpen ? <EyeOutlined /> : <EyeInvisibleOutlined />}
								</span>
							</div>
						}
					/>

					{isSelfPickup ? (
						<Space direction="vertical" size={16} style={{ width: '100%' }}>
							<div style={{ display: 'flex' }}>
								<div style={{ flex: 1, color: '#666' }}>
									自提人姓名：<span style={{ color: '#333' }}>{eyeOpen ? consignerName || '--' : maskName(consignerName)}</span>
								</div>
								<div style={{ flex: 1, color: '#666' }}>
									自提人电话：<span style={{ color: '#333' }}>{eyeOpen ? consignerMobile || '--' : maskPhone(consignerMobile)}</span>
								</div>
							</div>
							<div style={{ display: 'flex' }}>
								<div style={{ flex: 1, color: '#666' }}>
									身份证号码：<span style={{ color: '#333' }}>{eyeOpen ? identityCode || '--' : maskIdCard(identityCode)}</span>
								</div>
								<div style={{ flex: 1, color: '#666' }}>
									车牌号：<span style={{ color: '#333' }}>{eyeOpen ? licensePlate || '--' : maskLicense(licensePlate)}</span>
								</div>
							</div>
						</Space>
					) : (
						<Space direction="vertical" size={16} style={{ width: '100%' }}>
							<div style={{ display: 'flex' }}>
								<div style={{ flex: 1, color: '#666' }}>
									收货人姓名：<span style={{ color: '#333' }}>{eyeOpen ? consignee || '--' : maskName(consignee)}</span>
								</div>
								<div style={{ flex: 1, color: '#666' }}>
									收货人电话：<span style={{ color: '#333' }}>{eyeOpen ? mobile || '--' : maskPhone(mobile)}</span>
								</div>
							</div>
							<div style={{ color: '#666' }}>
								收货地址：<span style={{ color: '#333' }}>{eyeOpen ? address || '--' : maskAddress(address)}</span>
							</div>
						</Space>
					)}
				</div>
			</div>
		)
	}

	return (
		<div style={{ display: 'flex', alignItems: 'center' }}>
			{isTheSameAddress === false && (
				<Popover content="网批订单的地址与当前发货单的收货地址不一致" trigger="hover">
					<InfoCircleOutlined style={{ color: '#ff4d4f', marginRight: 8, fontSize: 16 }} />
				</Popover>
			)}
			<Typography.Link onClick={() => setModalVisible(true)}>{wpOrderCode}</Typography.Link>

			<Modal
				title="网批订单基本信息"
				open={modalVisible}
				onCancel={() => setModalVisible(false)}
				footer={null}
				width={600}
				destroyOnClose
			>
				{renderContent()}
			</Modal>
		</div>
	)
}

export default WpOrderModal
