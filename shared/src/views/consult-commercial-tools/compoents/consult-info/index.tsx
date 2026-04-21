import TitleBar from "@/components/title-bar";
import { Descriptions, Radio, Table } from "@shared/deps/antd";
import { DescripItem, getShowByValue, pricingRepliesColumns } from "@shared/src/views/consult-technology/product-selection/config";
import modules from './index.module.scss'
import { IResponseData } from "@shared/src/views/login/interface";
import { useEffect, useState } from "@shared/deps/react";
// import { pricingRepliesColumns } from "@/views/consult/consult-technology/product-selection/see/config";

interface IProps {
	seriesName?: string
	selectionRequirement?: string
	file?: string
	isFactory?: number		// 是否指定厂家
	factoryName?: string	// 厂家名称
	consultType?: number	// 咨询类型
	equipmentModel?: string	// 设备型号
	referConsultTechnologyId?: number | string	// 参考咨询技术ID
	equipmentModelMaterialCode?: string	// 设备型号物料编码
	consultMaterialList?: string	// 咨询物料清单
	consultTechnologyReplyPricingPageByItemId?: (data: object) => Promise<IResponseData<any>>	// 根据技术咨询条目ID分页查询答复核价列表
}

export default function Index(props: IProps) {
	const {
		seriesName,
		selectionRequirement,
		file,
		isFactory,
		factoryName,
		consultType,
		equipmentModel,
		equipmentModelMaterialCode,
		consultMaterialList,
		referConsultTechnologyId,
		consultTechnologyReplyPricingPageByItemId
	} = props

	const [pricingInfo, setPricingInfo] = useState<any>([])

	useEffect(() => {
		if (referConsultTechnologyId && consultTechnologyReplyPricingPageByItemId) {
			consultTechnologyReplyPricingPageByItemId({ consultTechnologyId: referConsultTechnologyId }).then(({ data }) => {
				setPricingInfo(data || [])
			})
		}
	}, [referConsultTechnologyId])

	return <div>
		<div style={{ marginBottom: '45px' }}></div>
		<TitleBar label={'咨询信息'}></TitleBar>
		<div className={modules['card']}>
			<TitleBar label={'产品信息'}></TitleBar>
			<Descriptions column={3}>
				{DescripItem('产品系列', <>{seriesName ? seriesName : '/'}</>)}
				{
					consultType === 10 && <>
						{DescripItem('设备型号', <>{equipmentModel ? equipmentModel : '/'}</>)}
						{DescripItem('设备型号物料编码', <>{equipmentModelMaterialCode ? equipmentModelMaterialCode : '/'}</>)}
					</>
				}

			</Descriptions>
			<Descriptions column={3}>
				{
					consultType === 10 && pricingInfo?.length > 0 && <>
						{DescripItem('核价物料清单', <>
							<Table
								scroll={{ x: 900 }}
								// style={{ maxWidth: 'calc(100% - 140px)', maxHeight: '200px' }}
								columns={pricingRepliesColumns}
								rowKey={(record: any) => record.id}
								dataSource={pricingInfo}
								pagination={false}
							/>
							
						</>)}
					</>
				}

			</Descriptions>
			<TitleBar label={'咨询内容'} style={{ marginTop: '48px' }}></TitleBar>
			{
				consultType === 10 && <Descriptions column={3}>
					{DescripItem('咨询物料清单', <div>{consultMaterialList ? getShowByValue(consultMaterialList) : '--'}</div>)}
				</Descriptions>
			}

			<Descriptions column={3}>
				{DescripItem('技术要求', <>{selectionRequirement}</>)}
			</Descriptions>
			<Descriptions column={3}>
				{DescripItem('指定厂家', <>
					<Radio.Group
						disabled
						options={[
							{ value: 0, label: '不指定厂家' },
							{ value: 1, label: '指定厂家' },
						]}
						value={isFactory}
					/>
					<span>{factoryName}</span>
				</>)}
			</Descriptions>
			<Descriptions column={3}>
				{DescripItem(
					'附件',
					<div>{file ? getShowByValue(file) : '--'}</div>
				)}
			</Descriptions>
		</div>
	</div>
}