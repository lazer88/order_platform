import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import { getBtnJurisdiction, getDictInfo, showStringByLength } from '@/utils/common'
import { ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import { dict, PRICE_TYPE_ENUM, STATUS_COLOR } from '../../config'
import modules from './index.module.scss'
import { Tabs, Typography } from '@shared/deps/antd'

import { useEffect, useState } from '@shared/deps/react'
import dayjs from '@shared/deps/dayjs'
import OverLine from '@/components/overLine'
import CustomerScope from './components/customer-scope'
import { getAuthorizationCategoryTree, getPriceDetails } from '@/api/finance/price-list'
import Template from '@/components/template'
import UseSituation from './components/use-situation'
import AdjustRecord from './components/adjust-record/adjust-record'
import { useMount } from '@shared/deps/ahooks'
import CommodityPrice from '../../basc-price/view/components/commodity-price/commodity-price'

const Index = () => {
	const navigate = useNavigate()
	const { state } = useLocation()
	const [data, setData] = useState<any>({})
	const [activePane, setActivePane] = useState('1')
	const [cateOptions, setCateOptions] = useState([])

	const basicInfoConfig: { label: string; value: string; render: (val?: any) => void }[] = [
		{ label: '负责人', value: 'responsiblePersonName', render: (val: string) => <>{showStringByLength(val, 5)}</> },
		{
			label: '产品线',
			value: 'productLineValue',
			render: (val: number) => <>{val ? dict.commodity_product_line_value[val] : '/'}</>
		},
		{
			label: '开始时间',
			value: 'beginTime',
			render: (val: number) => <>{val ? dayjs(val).format('YYYY-MM-DD') : '/'}</>
		},
		{
			label: '结束时间',
			value: 'endTime',
			render: (val: number) => <>{val ? dayjs(val).format('YYYY-MM-DD') : '/'}</>
		},
		{
			label: '备注说明',
			value: 'remark',
			render: (val: string) => <OverLine overLine={1}>{val || '/'}</OverLine>
		}
	]
	useMount(() => {
		getCateData()
	})
	const getCateData = async () => {
		const res = await getAuthorizationCategoryTree()
		setCateOptions(res.data)
	}
	//  tabs页
	const tabsItems = [
		{
			key: '1',
			label: '商品价格',
			children: (
				<CommodityPrice
					numConfig={data.numConfig}
					cateOptions={cateOptions}
					businessClassification={data.businessClassification}
					type={PRICE_TYPE_ENUM.REDATE}
				/>
			)
		},
		{
			key: '2',
			label: '调整记录',
			disabled: ![67, 68, 69, 70, 33, 39].includes(data.status),
			children: (
				<AdjustRecord
					id={state?.id}
					dict={dict}
					priceStatus={data.status}
					numConfig={data.numConfig}
					businessClassification={data.businessClassification}
					productLineValue={data?.productLineValue}
				/>
			)
		},
		{
			key: '3',
			label: '客户范围',
			children: <CustomerScope id={state?.id} customerScopeConfig={data.customerScopeConfig} dict={dict} />
		},
		{
			key: '4',
			label: '使用情况',
			disabled: ![67, 68, 69, 70, 33, 39].includes(data.status),
			children: <UseSituation id={state?.id} />
		}
	]

	useEffect(() => {
		if (state?.id) getDetails()
	}, [state?.id])

	//  获取详情信息
	const getDetails = () => {
		getPriceDetails({
			priceId: state?.id,
			type: PRICE_TYPE_ENUM.REDATE
		}).then(({ data }) => {
			setData(data)
		})
	}

	return (
		<>
			<div className={modules.title}>
				<span className={modules['title-name']}>
					{showStringByLength(`${dict.commodity_price_type[PRICE_TYPE_ENUM.REDATE]}格表：${data.name}`, 30)}
				</span>
				<span
					className={modules['title-status']}
					style={{ backgroundColor: STATUS_COLOR[data.status] || '#503FA6' }}
				>
					{dict.commodity_price_status[data.status]}
				</span>
				<Template open={data.approvalFlag && getBtnJurisdiction(`/finance/price-list/rebate-price/approve`)}>
					<Typography.Link
						style={{ marginLeft: 'auto', marginRight: 16 }}
						onClick={() =>
							navigate('/finance/price-list/rebate-price/approve', {
								state: {
									businessKey: data.id,
									processInstanceId: data.processInstanceId,
									path: '/finance/price-list'
								}
							})
						}
					>
						审批单
					</Typography.Link>
				</Template>
			</div>
			<div className={modules.info}>
				{basicInfoConfig?.map((i: { label: string; value: string; render: (val: any) => void }, index) => {
					return (
						<div
							className={
								index == basicInfoConfig.length - 1
									? modules['info-singleLast']
									: modules['info-single']
							}
							key={index}
						>
							<span className={modules['info-label']}>{i.label}</span>
							<span className={modules['info-value']}>
								{i?.render ? i.render(data[i.value]) : data[i.value]}
							</span>
						</div>
					)
				})}
			</div>
			<Tabs activeKey={activePane} onChange={(key: string) => setActivePane(key)} items={tabsItems}></Tabs>
		</>
	)
}

export default Index
