import useLocation from '@/hooks/use-location'
import FormRender from '@/components/form-render'
import React, { useState, useRef, useEffect, useMemo } from '@shared/deps/react'
import {
	Modal,
	Button,
	Input,
	Table,
	Space,
	Descriptions,
	Typography,
	ConfigProvider,
	message,
	Form,
	Radio
} from '@shared/deps/antd'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { Schema } from '@/components/form-render'
import type { FormInstance, WidgetProps } from '@shared/deps/form-render'
import ManageReceive from './manage-receive'
import {
	getDeliveryList,
	getSalesCompanyWarehouseList,
	getSalesCompanyWarehouseRecentConfig,
	getSelfList
} from '@/api/send-out-goods/send-order/add'
import modules from './manage-receive.module.scss'

import { useBoolean } from '@/hooks'
import { EyeInvisibleOutlined, EyeOutlined } from '@ant-design/icons'

type Props = {
	title?: string
	dict: Record<string, any>
	deliveryInfo?: 1 | 2 | 3
	getDelivery: (e: any, line: number) => void
	productLine: number
	editInfo: any
}

interface Item {
	detailedAddress: string | undefined
	areaName: any
	id: number
	key: string
	name: string
	mobilePhone: string
	detailAddress?: string
	addressType?: string
	idCardNumber?: string
	licensePlateNumber?: string
	provinceCode?: number
	provinceName?: string
	cityCode?: number
	cityName?: string
	downtownCode?: number
	downtownName?: string
	townCode?: number
	townName?: string
}
// deliveryInfo 配送类型 1小库 2工地 3自提 4外仓 5基地 6外仓提货
const DeliveryDetails: React.FC<WidgetProps & Props> = props => {

	const { dict, dependValues, addons, value } = props ?? {}
	const { setValueByPath, dataPath } = addons ?? {}
	const [eyeShow, setEyeShow] = useState(false)
	const { state }: any = useLocation()
	const deliveryInfo: 1 | 2 | 3 = dependValues?.[0]

	// const [operateType, setOperateType] = useState<number>(0) // 1：小库，2:工地，3：自提人
	const [tableData, setTableData] = useSetState<Record<number | string, any>>({
		1: {
			deliveryData: [] //小库收货人
		},
		2: {
			deliveryData: [] // 物流工地收货人
		},
		3: {
			deliveryData: [] // 自提收货人
		},
		loading: false
	})
	const [openModal, setOpenModal] = useState<boolean>(false)
	const manageRef = useRef<any>()
	const [firstGet, setFirstGet] = useState(true)
	const [isTabEdit, setIsTabEdit] = useState(false)
	useEffect(() => {

		if (!deliveryInfo || firstGet) return
		// deliveryInfo==3 意思是配送类型是自提
		// setOperateType(deliveryInfo)
		if (Number(deliveryInfo) === 1 && !tableData[deliveryInfo].deliveryData?.length) {
			return getSales()
		} else if (Number(deliveryInfo) === 2 && !tableData[deliveryInfo].deliveryData?.length) {

			return getReceiver()
		} else if (Number(deliveryInfo) === 3 && !tableData[deliveryInfo].deliveryData?.length) {
			return getSelfPerson()
		}
		setValueByPath(dataPath, tableData[deliveryInfo].deliveryData)
	}, [deliveryInfo])

	useEffect(() => {
		if (!deliveryInfo) return
		if ((state?.isEdit && firstGet) || (!state?.isEdit && firstGet)) {
			setFirstGet(false)
			if (Number(deliveryInfo) === 2) {

				getReceiver(value)
			} else if (Number(deliveryInfo) === 3) {
				getSelfPerson(value)
			} else {
				getSales(value)
			}
		}
	}, [value, deliveryInfo])
	//  获取默认收货人
	const getReceiver = useMemoizedFn((info?: any) => {
		setTableData({ loading: true })
		getDeliveryList({})
			.then((res: any) => {

				const defaultData = res.data.filter((i: any) => i.isDefault == 1 && i.idCardNumber)
				setTableData({ 2: { deliveryData: info || defaultData }, loading: false })
				!info && setValueByPath(dataPath, defaultData)

				// props.addons.setValues({ deliveryDetails: defaultData })
			})
			.catch(() => {
				setTableData({ loading: false })
			})
	})

	//  获取默认自提人
	const getSelfPerson = useMemoizedFn((info?: any) => {
		setTableData({ loading: true })
		getSelfList({})
			.then((res: any) => {
				const defaultData = res.data.filter((i: any) => i.isDefault == 1)
				setTableData({ 3: { deliveryData: info || defaultData }, loading: false })

				!info && setValueByPath(dataPath, defaultData)

				// props.addons.setValues({ deliveryDetails: defaultData })
			})
			.catch(() => {
				setTableData({ loading: false })
			})
	})
	//  获取默认小库收件人
	const getSales = useMemoizedFn((info?: any) => {
		console.log(info);

		setTableData({ loading: true })
		getSalesCompanyWarehouseRecentConfig()
			.then(({ code, data }: any) => {
				const defaultData = [
					{
						...data,
						downtownName: data.areaName,
						downtownCode: data.areaCode,
						storeName: data.name,
						name: data.consigneeName,
						mobilePhone: data?.consigneePhoneNumber,
						companyWarehouseCode: data?.warehouseCode
					}
				]
				setTableData({ 1: { deliveryData: info || defaultData }, loading: false })

				!info && setValueByPath(dataPath, defaultData)

				// props.addons.setValues({ deliveryDetails: defaultData })
			})
			.catch(() => {
				setTableData({ loading: false })
			})
	})

	const columns = {
		1: [
			{ title: '姓名', dataIndex: 'consigneeName', editable: true },
			{
				title: '收货人电话',
				dataIndex: 'consigneePhoneNumber',
				editable: true,
				render: (text: string) => <span>{eyeShow ? (text?.slice(0, 3) + '****' + text?.slice(7)) : text}</span>
			},
			{
				title: '仓库编码',
				dataIndex: 'companyWarehouseCode',
				render: (text: string) => text ? text : '--'
			},
			{
				title: '详细地址',
				dataIndex: 'detailAddress',
				editable: true,
				render: (text: string, record: Item, index: number) => (
					<>{`${record.provinceName}${record.cityName}${record.areaName}${record?.townName}${eyeShow ? '****' : record?.detailAddress || record?.detailedAddress}`}</>
				)
			}
		],
		2: [
			{
				title: '姓名',
				dataIndex: 'name',
				editable: true
			},
			{
				title: '手机号码',
				dataIndex: 'mobilePhone',
				editable: true,
				render: (text: string) => <span>{eyeShow ? (text?.slice(0, 3) + '****' + text?.slice(7)) : text}</span>
			},
			{
				title: '身份证号码',
				dataIndex: 'idCardNumber',
				editable: true,
				width: '200px',
				render: (text: string) => <span>{text ? (eyeShow ? (text?.slice(0, 6) + '****' + text?.slice(15)) : text) : '--'}</span>
			},
			{
				title: '详细地址',
				dataIndex: 'detailAddress',
				editable: true,
				render: (text: string, record: Item, index: number) => (
					<>{`${record?.provinceName}${record?.cityName}${record?.downtownName}${record?.townName}${eyeShow ? '****' : record?.detailAddress}`}</>
				)
			}
		],
		3: [
			{
				title: '姓名',
				dataIndex: 'name',
				editable: true
			},
			{
				title: '手机号码',
				dataIndex: 'mobilePhone',
				editable: true,
				render: (text: string) => <span>{eyeShow ? (text?.slice(0, 3) + '****' + text?.slice(7)) : text}</span>
			},
			{
				title: '身份证号码',
				dataIndex: 'idCardNumber',
				editable: true,
				render: (text: string) => <span>{text ? (eyeShow ? (text?.slice(0, 6) + '****' + text?.slice(15)) : text) : '--'}</span>
			},
			{
				title: '车牌号',
				dataIndex: 'licensePlateNumber',
				width: '13%',
				editable: true,
				render: (text: string) => (
					<span
						style={{ background: '#edecf6', padding: '3px', color: '#503FA6', border: '1px solid #503FA6' }}
					>
						{text
							? (eyeShow ? (text?.slice(0, 2) + '****' + (text?.length === 8 ? text?.slice(6) : text?.slice(5))) : text)
							: ''}
					</span>
				)
			}
		]
	}

	const emptyButton = () => {

		return (
			<Typography.Link onClick={() => setOpenModal(true)}>
				+ 新增{Number(deliveryInfo) === 2 ? '收货' : '自提'}人信息
			</Typography.Link>
		)
	}
	const BthName = {
		1: '管理收货人信息',
		2: '管理收货人信息',
		3: '选择自提人信息'
	}
	const confirmModal = useMemoizedFn(() => {
		const msg = {
			1: '请选择收货人信息',
			2: '请选择收货人信息',
			3: '请选择自提人信息'
		}
		const status = manageRef.current?.getEditingKey()
		if (status) return message.error('请完成编辑')
		const data = manageRef.current?.chooseData()
		if (!data?.length) return message.error(msg?.[deliveryInfo])

		if (deliveryInfo == 2 && !data?.[0]?.idCardNumber) {
			message.error('身份证号码为空，请先补充后再选择')
			return
		}

		setTableData({ [deliveryInfo!]: { deliveryData: data } })
		// if (deliveryInfo == 2) {
		// 	setTableData({ selfData: data })
		// } else {
		// 	setTableData({ receiveData: data })
		// }
		console.log(data);

		setValueByPath(dataPath, data)

		// props.addons.setValues({ deliveryDetails: data })
		setOpenModal(false)
	})
	return (
		<>
			<div style={{ width: '100%' }}>
				<Space>
					<Button type="primary" style={{ margin: '16px 0' }} onClick={() => setOpenModal(true)}>
						{BthName[deliveryInfo!]}
					</Button>
					<div onClick={() => setEyeShow(!eyeShow)}>{eyeShow ? <EyeOutlined style={{ fontSize: '20px' }} /> : <EyeInvisibleOutlined style={{ fontSize: '20px' }} />}</div>
				</Space>
				<ConfigProvider renderEmpty={emptyButton}>
					<Table
						columns={columns[deliveryInfo!]}
						dataSource={tableData[deliveryInfo!]?.deliveryData}
						loading={tableData.loading}
						rowKey="id"
						pagination={false}
					></Table>
				</ConfigProvider>
			</div>
			<Modal
				open={openModal}
				width={1200}
				title={<Space>
					<div>{BthName[deliveryInfo!]}</div>
					<div onClick={() => setEyeShow(!eyeShow)}>{eyeShow ? <EyeOutlined style={{ fontSize: '20px' }} /> : <EyeInvisibleOutlined style={{ fontSize: '20px' }} />}</div>
				</Space>}
				okButtonProps={{ disabled: isTabEdit }}
				onCancel={() => setOpenModal(false)}
				onOk={() => confirmModal()}
				destroyOnHidden
			>
				<ManageReceive
					type={deliveryInfo!}
					dict={dict}
					eyeShow={eyeShow}
					defaultSelect={tableData?.[deliveryInfo!]?.deliveryData[0]?.id || 0}
					manageRef={manageRef}
					setIsTabEdit={setIsTabEdit}
				/>
			</Modal>
		</>
	)
}

export default DeliveryDetails
