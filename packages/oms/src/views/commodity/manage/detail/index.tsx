// import NoPermission from '@/components/no-permission'
import TitleBar from '@/components/title-bar'
import { getBtnJurisdiction, getDictInfo, showStringByLength } from '@/utils'
import { Descriptions, Divider, Space, Table, Tabs, Tag, Image } from '@shared/deps/antd'
import { useLocation } from 'react-router-dom'
import React, { useEffect, useState } from '@shared/deps/react'
import {
	getCommodityDetail,
	getCommodityBrief,
	getCommodityPictureInfo,
	getCommoditySize,
	getCommodityProduceInfo,
	getCommodityAfterSaleInfo,
	getCommodityMachineInfo,
	getCommodityTechInfo
} from '@/api/commodity'
import { useSetState } from '@shared/deps/ahooks'
import { afterSaleConf, detailConf, machineConf, pictureConf, produceConf, sizeConf, techConf } from '../config'
import NoPer from '@/components/no-permission'
import './index.scss'
import { DownOutlined, UpOutlined } from '@ant-design/icons'
import noPicturePng from '@/assets/images/icons/noPicturePng.png'
import { ObjectStructure } from '@/utils/dict.handler'

const options = await getDictInfo('commodity_status', false, ObjectStructure)
type Info = {
	attribute: number
	category: number
	categoryPathName: string
	hasMatchingRelation: boolean
	id: number
	model: string
	status: number
}
const Detail = () => {
	const [activePane, setActivePane] = useState('1')
	const [info, setInfo] = useState<Info>()
	const [detailState, setDetailState] = useSetState<{ [key: string]: any }>({})
	const busTabs = [
		{
			label: '基础信息',
			key: '1',
			children: !getBtnJurisdiction('/commodity/commodity-management/basic-info')
				? ''
				: // <NoPermission />
				  ''
		},
		{
			label: '商品图片',
			key: '2',
			children: <></>
		},
		{
			label: '尺寸包装',
			key: '3',
			children: <></>
		},
		{
			label: '生产信息',
			key: '4',
			children: <></>
		},
		...(info?.hasMatchingRelation
			? [
					{
						label: '配套信息',
						key: '5',
						children: <></>
					}
			  ]
			: []),
		{
			label: '技术参数',
			key: '6',
			children: <></>
		},
		{
			label: '售后信息',
			key: '7',
			children: <></>
		}
	]

	const apiConf: { [key: string]: { per: string; func: Function } } = {
		'1': { per: '/commodity/manage/basic-info', func: getCommodityBrief },
		'2': { per: '/commodity/manage/picture-info', func: getCommodityPictureInfo },
		'3': { per: '/commodity/manage/size-info', func: getCommoditySize },
		'4': { per: '/commodity/manage/produce-info', func: getCommodityProduceInfo },
		'5': { per: '/commodity/manage/match-info', func: getCommodityMachineInfo },
		'6': { per: '/commodity/manage/tech-info', func: getCommodityTechInfo },
		'7': { per: '/commodity/manage/sale-info', func: getCommodityAfterSaleInfo }
	}
	const contentConf: { [key: string]: any } = {
		1: detailConf,
		2: pictureConf,
		3: sizeConf,
		4: produceConf,
		5: machineConf,
		6: techConf,
		7: afterSaleConf
	}

	// 配套信息-配套信息、技术参数-配套机-技术参数 描述列表
	const renderInfoDescription = (data: any, conf: any, index: number) => (
		<>
			<Descriptions column={3} colon>
				{conf.list?.map((o: any, itemIndex: number) => (
					<Descriptions.Item
						key={`${itemIndex}-${index}`}
						styles={{
                            label: {
                                color: '#9D9D9D',
                                justifyContent: 'right',
                                width: 170
                            }
						}}
						label={o.label}
					>
						{o.render ? o.render(data) : data[o.key] || '/'}
					</Descriptions.Item>
				))}
			</Descriptions>
			<Descriptions column={3} colon>
				{data[conf.mapKey]?.map((item: { columnValue: string; columnComment: string; columnUnit: string }) => (
					<Descriptions.Item
						key={`${index}-${item.columnComment}`}
                        styles={{
                            label: {
                                color: '#9D9D9D',
                                justifyContent: 'right',
                                width: 170
                            }
                        }}
						label={item.columnComment}
					>
						{item.columnValue ? item.columnValue + `${item.columnUnit ? `(${item.columnUnit})` : ``}` : '/'}
					</Descriptions.Item>
				))}
			</Descriptions>
			{index < detailState[conf.key].length - 1 ? <Divider /> : <></>}
		</>
	)
	// 技术参数-技术参数 描述列表
	const renderTechnicalDescription = (conf: any, index: number) => (
		<>
			<Descriptions column={3} colon>
				{conf.list?.map((o: any, itemIndex: number) => (
					<Descriptions.Item
						key={`${index}-${itemIndex}`}
                        styles={{
                            label: {
                                color: '#9D9D9D',
                                justifyContent: 'right',
                                width: 170
                            }
                        }}
						label={o.label}
					>
						{o.render ? o.render(detailState[conf.key]) : detailState[conf.key]?.[o.key] || '/'}
					</Descriptions.Item>
				))}
				{detailState[conf.key]?.[conf.mapKey]?.map(
					(item: { columnValue: string; columnComment: string; columnUnit: string }) => {
						let isJsonArr = false
						let valueArr
						try {
							valueArr = JSON.parse(item.columnValue)
							if (Array.isArray(valueArr)) {
								isJsonArr = true
							}
						} catch (e) {
							console.log(e)
						}
						let content: any = ''
						if (isJsonArr) {
							content = (
								<div>
									{valueArr.map((o: { name?: string; url?: string }, idx: number) => {
										if (o?.url) {
											return (
												<div key={idx}>
													<a href={o?.url} target="_blank">
														{o?.name}
													</a>
												</div>
											)
										}
									})}
								</div>
							)
						} else {
							content = item.columnValue
								? item.columnValue + `${item.columnUnit ? `(${item.columnUnit})` : ``}`
								: '/'
						}
						return (
							<Descriptions.Item
								key={`${index}-${item.columnComment}`}
                                styles={{
                                    label: {
                                        color: '#9D9D9D',
                                        justifyContent: 'right',
                                        width: 170
                                    }
                                }}
								label={item.columnComment}
							>
								{content}
							</Descriptions.Item>
						)
					}
				)}
			</Descriptions>
		</>
	)

	// 基础信息-基础参数 尺寸包装-尺寸重量、包装清单 生产信息-生产信息 售后信息-售后信息 描述列表
	const renderDescriptions = (conf: any, index: number) => (
		<Descriptions column={3} colon>
			{conf.list?.map((o: any, itemIndex: number) => (
				<Descriptions.Item
					key={index + itemIndex}
                    styles={{
                        label: {
                            color: '#9D9D9D',
                            justifyContent: 'right',
                            width: 170
                        }
                    }}
					label={o.label}
				>
					{o.type == 'img' ? (
						detailState[o.key]?.length > 0 ? (
							<Image.PreviewGroup>
								{detailState[o.key]?.map((img: string, index: number) => (
									<Image key={index} width={200} src={img} />
								))}
							</Image.PreviewGroup>
						) : (
							'/'
						)
					) : o.render ? (
						o.render(detailState)
					) : (
						detailState[o.key] || '/'
					)}
				</Descriptions.Item>
			))}
		</Descriptions>
	)

	const ProductCard = (item: {
		displayName: string
		code: string
		propertyList: { id: number; name: string; propertyItemId: number; value: string }[]
	}) => {
		const [isHidden, setIsHidden] = useState(true)
		return (
			<div style={{ height: isHidden ? '110px' : 'auto' }} className={'product-card'}>
				<div className={'card-code'}>{item.code}</div>
				<div className={'card-option'} onClick={() => setIsHidden(!isHidden)}>
					<div>{isHidden ? '展开' : '收起'}</div>
					<div style={{ fontSize: '10px', color: '#503fa6', marginLeft: '4px' }}>
						{isHidden ? <DownOutlined /> : <UpOutlined />}
					</div>
				</div>
				<div className={'card-name'}>{showStringByLength(item.displayName, 15)}</div>
				{item.propertyList
					? isHidden
						? item.propertyList.slice(0, 1).map(propertyItem => {
								return (
									<div key={propertyItem.id} style={{ display: 'flex', alignItems: 'center' }}>
										<div className={'card-key'}>{`${propertyItem.name}:`}</div>
										<div className={'card-value'}>{propertyItem.value}</div>
									</div>
								)
						  })
						: item.propertyList.map(propertyItem => {
								return (
									<div key={propertyItem.id} style={{ display: 'flex', alignItems: 'center' }}>
										<div className={'card-key'}>{`${propertyItem.name}:`}</div>
										<div className={'card-value'}>{propertyItem.value}</div>
									</div>
								)
						  })
					: ''}
			</div>
		)
	}

	// 生产信息-生产用编码卡片
	const renderProduceCard = (
		info: {
			id: number
			displayName: string
			codeType: number
			code: string
			propertyList: { id: number; name: string; propertyItemId: number; value: string }[]
		}[]
	) => {
		return (
			<div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '16px 28px' }}>
				{info?.map(
					(item: {
						id: number
						displayName: string
						code: string
						propertyList: { id: number; name: string; propertyItemId: number; value: string }[]
					}) => (
						<ProductCard
							key={item.id}
							displayName={item.displayName}
							propertyList={item.propertyList}
							code={item.code}
						/>
					)
				)}
			</div>
		)
	}

	// 商品图片
	const renderPicture = (item: string[] | string) => {
		if (typeof item === 'string') {
			return (
				<Image
					width={64}
					height={64}
					preview={!!item}
					fallback={noPicturePng}
					src={item ? item : noPicturePng}
				/>
			)
		} else {
			return (
				<div style={{ display: 'flex', gap: '12px' }}>
					{item.map((i: string, index: number) => {
						return (
							<Image
								key={index}
								width={64}
								height={64}
								preview={!!i}
								fallback={noPicturePng}
								src={i ? i : noPicturePng}
							/>
						)
					})}
				</div>
			)
		}
	}
	const content = (conf: any) => (
		<>
			{conf?.map((i: any, index: number) => {
				const isSingleTechnicalParamList = i.key === 'singleTechnicalParamList'
				const isMatchingRelationList = i.table === 'matchingRelationList'
				const hasData = detailState[i.key || i.table]?.length > 0
				return (
					<div key={index}>
						{isSingleTechnicalParamList || isMatchingRelationList ? (
							hasData ? (
								<TitleBar label={i.title} />
							) : (
								''
							)
						) : (
							<TitleBar label={i.title} />
						)}
						{i.list ? (
							i.key ? (
								isSingleTechnicalParamList || i.key == 'matchingInfoList' ? (
									<>
										{detailState[i.key]?.map((res: any, index: number) => (
											<div key={index}>{renderInfoDescription(res, i, index)}</div>
										))}
									</>
								) : (
									<>{renderTechnicalDescription(i, index)}</>
								)
							) : (
								<>{renderDescriptions(i, index)}</>
							)
						) : (
							''
						)}
						{i.table && detailState[i.table]?.length > 0 ? (
							<Table columns={i.columns} dataSource={detailState[i.table]} pagination={false} />
						) : (
							''
						)}
						{i.card && renderProduceCard(detailState.productionCodeInfos)}
						{i.picture && detailState.mainPicture && renderPicture(detailState.mainPicture)}
						{i.assistPicture && detailState.subPictureList && renderPicture(detailState.subPictureList)}
						{i.detailPicture &&
							detailState.detailPagePictureList &&
							renderPicture(detailState.detailPagePictureList)}
						{index < conf.length - 1 ? <Divider /> : <></>}
					</div>
				)
			})}
		</>
	)
	const { state }: { state: any } = useLocation()

	const getDetail = async () => {
		const resp = await getCommodityDetail(Number(state?.id))
		const res = getBtnJurisdiction('/commodity/manage/basic-info')
			? await getCommodityBrief(Number(state?.id))
			: { data: {} }
		setInfo(resp.data)
		setDetailState(res.data)
	}
	useEffect(() => {
		!!state?.id && getDetail()
	}, [state?.id])

	const onChangePane = (e: string) => {
		setDetailState({})
		setActivePane(e)
		const func = apiConf[e]?.func
		getBtnJurisdiction(apiConf[activePane].per) &&
			func(state?.id).then((res: any) => {
				setDetailState(res.data)
			})
	}
	return (
		<>
			<Space size={'middle'} direction="vertical">
				<Space>
					<h3 style={{ margin: 0 }}>{info?.model}</h3>
					<Tag color={options[info?.status as number] == '启用' ? '#45AF2E' : 'rgb(157, 157, 157)'}>
						{options[info?.status as number]}
					</Tag>
					{typeof info?.attribute == 'number' && (
						<Tag color={info?.attribute == 1 ? '#503fa6' : '#F1761C'}>
							{info?.attribute == 1 ? '标品' : '非标'}
						</Tag>
					)}
				</Space>
				<div style={{ color: '#666666' }}>{info?.categoryPathName}</div>
			</Space>
			<Divider style={{ marginBottom: 0 }} />
			<Tabs items={busTabs} activeKey={activePane} onChange={(key: string) => onChangePane(key)}></Tabs>
			{getBtnJurisdiction(apiConf[activePane].per) ? content(contentConf[activePane]) : <NoPer />}
		</>
	)
}
export default Detail
