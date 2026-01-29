import { useEffect, useMemo, useState } from '@shared/deps/react'
import TitleBar from '@/components/title-bar'
import { Button, Col, Descriptions, Row, Table } from '@shared/deps/antd'
import dayjs from '@shared/deps/dayjs'
import modules from './../adjust-approval.module.scss'
import { useSelector } from 'react-redux'
import { StoreState } from '@/store'
import { useBoolean } from '@/hooks'
import { UpOutlined, DownOutlined } from '@ant-design/icons'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import {
	IAddCommodityCustomerTable,
	IAdjustCoefficientTable,
	IAdjustCustomerTable,
	IAdjustRecordTable,
	IAdjustTime,
	IPriceConfigList
} from './interface'
import {
	getAddCommodityCustomerColumns,
	getAdjustCoeffcientColumns,
	getAdjustCustomerColumns,
	getAdjustPriceColumns
} from './config'
import CustomerViewPrice from '../../../basc-price/view/components/customer-scope/components/customer-view-price'
import { pagePriceAdjustCommodityPriceConfigs } from '@/api/finance/price-list'
import { exportBasicPriceAdjust } from '../../../until'
import Template from '@/components/template'
import { getBtnJurisdiction } from '@/utils/common'

interface IProps {
	adjustData: { createdTime: number; createdByName: string; detailVOList: any; customerInfoList: [] }
	businessClassification: number
	adjustId: number
}

const Index: React.FC<IProps> = (props: IProps) => {
	const { adjustData, businessClassification, adjustId } = props
	const [adjustDetail, setAdjustDetail] = useState<{
		createdTime: number
		createdByName: string
		adjustTimeList: IAdjustRecordTable[]
		adjustPriceList: IAdjustRecordTable[]
		adjustCoeffcientBeforeList: IAdjustCoefficientTable[]
		adjustCoeffcientAfterList: IAdjustCoefficientTable[]
		customerInfoList: IAddCommodityCustomerTable[]
		adjustCustomerList: IAdjustCustomerTable[]
		adjustTimeObj: IAdjustTime
	}>({
		createdTime: 0,
		createdByName: '',
		adjustTimeList: [],
		adjustPriceList: [],
		adjustCoeffcientAfterList: [],
		adjustCoeffcientBeforeList: [],
		customerInfoList: [],
		adjustCustomerList: [],
		adjustTimeObj: { beforeEndTime: '', afterEndTime: '' }
	})
	const [viewPrice, setViewPrice] = useSetState<{
		open: boolean
		channelOutletsName: string
		adjustDetailId: number
		channelOutletsId: number
	}>({ open: false, channelOutletsName: '', adjustDetailId: 0, channelOutletsId: 0 })
	const { administrativeCode } = useSelector((store: StoreState) => store.counter)
	const PROVINCE_DATA =
		administrativeCode?.options.map(i => {
			return { value: i.value, label: i.label }
		}) ?? []
	const [isShowOrigin, setIsShowOrigin] = useBoolean(false)
	const [expandedRows, setExpandedRows] = useState<number[]>([])
	const [exportLoading, setExportLoading] = useState<boolean>(false)
	const openExpandRows = useMemoizedFn((id: number) => {
		if (expandedRows.includes(id)) {
			const filterExpandedRows = expandedRows.filter(i => i !== id)
			setExpandedRows(filterExpandedRows)
		} else {
			setExpandedRows([...expandedRows, id])
		}
	})

	useEffect(() => {
		if (adjustData) getAdjustData()
	}, [adjustData])

	//  获取调整单数据
	const getAdjustData = () => {
		let adjustTimeList: IAdjustRecordTable[] = [] //  调整结束时间列表数据
		let adjustPriceList: IAdjustRecordTable[] = [] //  调整价格列表数据
		let adjustCoeffcientBeforeList: IAdjustCoefficientTable[] = [] //  调整前价格系数列表数据
		let adjustCoeffcientAfterList: IAdjustCoefficientTable[] = [] //  调整后价格系数列表数据
		let adjustCustomerList: IAdjustCustomerTable[] = [] //  调整客户列表数据
		let adjustTimeObj: IAdjustTime = { beforeEndTime: '', afterEndTime: '' } //  调整结束时间数据
		adjustData.detailVOList.forEach((j: any) => {
			const {
				afterModifyCommodityInfo,
				beforeModifyCommodityInfo,
				deletedCommodityInfo,
				addCommodityInfo,
				afterModifyRegionPriceCoeffList,
				beforeModifyRegionPriceCoeffList,
				deletedCustomerInfo,
				modifyCustomerInfo,
				addCustomerInfo,
				beforeEndTime,
				afterEndTime
			} = j
			if (j?.type === 3) {
				//  调整时间
				adjustTimeObj.beforeEndTime = beforeEndTime
				adjustTimeObj.afterEndTime = afterEndTime
			} else if (j?.type === 11) {
				//  修改商品
				const obj = {
					...j,
					...afterModifyCommodityInfo,
					children: [{ ...beforeModifyCommodityInfo, isOrigin: true }]
				}
				adjustPriceList.push(obj)
			} else if (j?.type === 2) {
				//  删除商品
				const obj = { ...j, ...deletedCommodityInfo }
				adjustPriceList.push(obj)
			} else if (j?.type === 10) {
				//  新增商品
				const obj = { ...j, ...addCommodityInfo }
				adjustPriceList.push(obj)
			} else if (j?.type === 9) {
				//  调整价格系数
				adjustCoeffcientBeforeList = adjustCoeffcientBeforeList.concat(beforeModifyRegionPriceCoeffList)
				adjustCoeffcientAfterList = adjustCoeffcientAfterList.concat(afterModifyRegionPriceCoeffList)
			} else if (j?.type === 7) {
				//  删除客户
				const obj = { ...deletedCustomerInfo, type: 7, adjustDetailId: j.id }
				adjustCustomerList.push(obj)
			} else if (j?.type === 12) {
				//  修改客户价格
				const obj = { ...modifyCustomerInfo, type: 12, adjustDetailId: j.id }
				adjustCustomerList.push(obj)
			} else if (j?.type === 6) {
				//  新增客户
				const obj = { ...addCustomerInfo, type: 6, adjustDetailId: j.id }
				adjustCustomerList.push(obj)
			}
		})
		const handleData = {
			...adjustData,
			adjustTimeList,
			adjustPriceList,
			adjustCoeffcientBeforeList,
			adjustCoeffcientAfterList,
			adjustCustomerList,
			adjustTimeObj,
			customerInfoList: adjustData.customerInfoList?.map((j: any) => {
				const addAdjustData = adjustData.detailVOList?.find(
					(k: { type: number; id: number }) => k?.type === 10
				) ?? { id: 0 }
				return { ...j, adjustDetailId: addAdjustData?.id } //  需要存入调整单明细id，查看价格时需要使用
			})
		}
		setAdjustDetail(handleData)
	}

	const titleLabel = useMemo(() => {
		return (
			<div>
				<span style={{ marginRight: 8 }}>调整申请</span>
				<Template
					open={
						adjustDetail?.adjustPriceList?.length > 0 &&
						getBtnJurisdiction('/finance/price-list/basc-price/export')
					}
				>
					<Button
						type="primary"
						onClick={() => exportBasicPriceAdjust(adjustId, setExportLoading)}
						loading={exportLoading}
					>
						导出
					</Button>
				</Template>
			</div>
		)
	}, [adjustDetail, exportLoading, adjustId, exportBasicPriceAdjust, setExportLoading, getBtnJurisdiction])

	return (
		<>
			<TitleBar label={titleLabel} />
			<div style={{ marginBottom: 64 }}>
				<div className={modules.record}>
					<Descriptions column={6} style={{ marginLeft: '18px' }}>
						<Descriptions.Item label="创建人" styles={{ label: { color: '#9d9d9d', fontWeight: 600 } }}>
							{adjustDetail.createdByName}
						</Descriptions.Item>
						<Descriptions.Item label="创建时间" styles={{ label: { color: '#9d9d9d', fontWeight: 600 } }}>
							{dayjs(adjustDetail.createdTime).format('YYYY-MM-DD HH:mm:ss')}
						</Descriptions.Item>
					</Descriptions>
					<div style={{ padding: '17px' }} className={modules['record-single']}>
						{adjustDetail.adjustTimeObj?.afterEndTime && (
							<Row style={{ marginBottom: '8px' }}>
								<Col span={4}>
									<span style={{ color: '#9D9D9D', fontWeight: 600 }}>结束时间调整</span>
								</Col>
								<Col span={4}>
									<span style={{ color: '#9d9d9d', marginRight: '8px', fontWeight: 600 }}>
										调整前时间:
									</span>
									<span>{adjustDetail.adjustTimeObj.beforeEndTime}</span>
								</Col>
								<Col span={4}>
									<span style={{ color: '#9d9d9d', marginRight: '8px', fontWeight: 600 }}>
										调整后时间:
									</span>
									<span>{adjustDetail.adjustTimeObj.afterEndTime}</span>
								</Col>
							</Row>
						)}
						{adjustDetail?.adjustPriceList?.length > 0 && (
							//  调整商品价格
							<>
								<Table
									columns={getAdjustPriceColumns(
										openExpandRows,
										expandedRows,
										businessClassification
									)}
									dataSource={adjustDetail.adjustPriceList}
									pagination={false}
									rowKey={'id'}
									scroll={{ y: 400 }}
									virtual={adjustDetail.adjustPriceList?.length > 300 ? true : false}
									expandable={{
										expandedRowKeys: expandedRows,
										rowExpandable: record => (record.children?.length ?? 0) > 0,
										expandIconColumnIndex: -1
									}}
								></Table>
								{adjustDetail?.customerInfoList?.length > 0 && (
									//  【新增商品】的【客户范围】【设置价格】情况：
									<>
										<div style={{ marginTop: '16px', marginBottom: '16px' }}>
											【新增商品】的【客户范围】【设置价格】情况：
										</div>
										<Table
											columns={getAddCommodityCustomerColumns(setViewPrice)}
											dataSource={adjustDetail.customerInfoList}
											pagination={false}
											scroll={{ y: 400 }}
											rowKey={'id'}
										></Table>
									</>
								)}
							</>
						)}
						{adjustDetail.adjustCoeffcientBeforeList?.length > 0 && (
							//  调整收货地价格系数
							<>
								<Table
									columns={getAdjustCoeffcientColumns(PROVINCE_DATA)}
									dataSource={adjustDetail.adjustCoeffcientAfterList}
									pagination={false}
									scroll={{ y: 400 }}
								></Table>
								<div style={{ marginBottom: '16px', marginTop: '16px' }}>
									<span
										style={{
											color: '#503FA6',
											backgroundColor: '#edebf6',
											paddingLeft: '4px',
											paddingRight: '4px',
											border: '1px solid #503FA6',
											marginRight: '6px'
										}}
									>
										原数据
									</span>
									<span
										onClick={() => setIsShowOrigin.toggle()}
										style={{ cursor: 'pointer', color: '#503FA6' }}
									>
										{isShowOrigin ? <UpOutlined /> : <DownOutlined />}
									</span>
								</div>
								{isShowOrigin && (
									<Table
										columns={getAdjustCoeffcientColumns(PROVINCE_DATA)}
										dataSource={adjustDetail.adjustCoeffcientBeforeList}
										pagination={false}
										scroll={{ y: 400 }}
									></Table>
								)}
							</>
						)}
						{adjustDetail.adjustCustomerList?.length > 0 && (
							//  调整客户
							<Table
								columns={getAdjustCustomerColumns(setViewPrice)}
								dataSource={adjustDetail.adjustCustomerList}
								pagination={false}
								scroll={{ y: 400 }}
								rowKey={'id'}
							></Table>
						)}
					</div>
				</div>
			</div>
			<CustomerViewPrice
				open={viewPrice.open}
				onClose={() => setViewPrice({ open: false })}
				channelOutletsName={viewPrice.channelOutletsName}
				hasVersion={false}
				adjustDetailId={viewPrice.adjustDetailId}
				channelOutletsId={viewPrice.channelOutletsId}
				getConfigData={pagePriceAdjustCommodityPriceConfigs}
			/>
		</>
	)
}

export default Index
