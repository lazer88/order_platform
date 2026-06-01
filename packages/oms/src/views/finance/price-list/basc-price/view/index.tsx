import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import { Button, Tabs, Typography } from '@shared/deps/antd'
import { ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import modules from './index.module.scss'

import { useEffect, useMemo, useState } from '@shared/deps/react'
import { getAuthorizationCategoryTree, getPriceDetails } from '@/api/finance/price-list'
import { getBtnJurisdiction, getDictInfo, showStringByLength } from '@/utils/common'
import dayjs from '@shared/deps/dayjs'
import { dict, PRICE_TYPE_ENUM, STATUS_COLOR } from '../../config'
import { useMount } from '@shared/deps/ahooks'
import OverLine from '@/components/overLine'
import CommodityPrice from './components/commodity-price/commodity-price'
import Template from '@/components/template'
import PriceCoefficient from './components/price-coefficient'
import CustomerScope from './components/customer-scope'
import AdjustRecord from './components/adjust-record/adjust-record'

const Index = () => {
	const [activePane, setActivePane] = useState('1')
	const { state } = useLocation()
	const [data, setData] = useState<any>({})
	const [cateOptions, setCateOptions] = useState([])
	const navigate = useNavigate()
	useEffect(() => {
		if (state?.id) getDetails()
	}, [state?.id])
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

	//  获取详情信息
	const getDetails = () => {
		if (state?.id) {
			getPriceDetails({
				priceId: state?.id,
				type: PRICE_TYPE_ENUM.BASIC
			}).then((res: any) => {
				if (res.code == '00000') {
					setData(res.data)
				}
			})
		}
	}

	useMount(() => {
		getCateData()
	})
	const getCateData = async () => {
		const res = await getAuthorizationCategoryTree()
		setCateOptions(res.data)
	}

	const tabsItems = useMemo(() => {
		const items = [
			{
				key: '1',
				label: '商品价格',
				children: (
					<CommodityPrice cateOptions={cateOptions} businessClassification={data.businessClassification} type= {PRICE_TYPE_ENUM.BASIC}/>
				)
			},
			{
				key: '2',
				disabled: ![67, 68, 69, 70, 33, 39].includes(data.status),
				label: '调整记录',
				children: (
					<AdjustRecord
						id={state?.id}
						dict={dict}
						priceStatus={data.status}
						businessClassification={data.businessClassification}
						productLineValue={data?.productLineValue}
					/>
				)
			},
			...(data.businessClassification === 2
				? [
						{
							key: '3',
							label: '收货地价格系数',
							children: <PriceCoefficient id={state?.id} />
						}
				  ]
				: []),
			{
				key: '4',
				label: '客户范围',
				children: <CustomerScope id={state?.id} customerScopeConfig={2} />
			}
		]
		return items
	}, [data.businessClassification, data.status, data?.productLineValue, state?.id, cateOptions])

	return (
		<>
			<div className={modules.title}>
				<span className={modules['title-name']}>{showStringByLength(`基准价格表：${data.name}`, 30)}</span>
				<span
					className={modules['title-status']}
					style={{ backgroundColor: STATUS_COLOR[data.status] || '#503FA6' }}
				>
					{dict.commodity_price_status[data.status]}
				</span>
				<Template open={data.approvalFlag && getBtnJurisdiction(`/finance/price-list/basc-price/approve`)}>
					<Typography.Link
						style={{ marginLeft: 'auto', marginRight: 16 }}
						onClick={() =>
							navigate('/finance/price-list/basc-price/approve', {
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
				{basicInfoConfig.map((i: { label: string; value: string; render: (val: any) => void }, index) => {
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
