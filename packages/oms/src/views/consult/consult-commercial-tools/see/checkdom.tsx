import TitleBar from '@/components/title-bar'
import { Descriptions} from '@shared/deps/antd'
import {
	DescripItem,
	dict,
	getShowByValue,
	projectInfo,
	searchTreeById
} from '@shared/src/views/consult-technology/product-selection/config'
import {  useEffect, useState } from '@shared/deps/react'
import modules from './index.module.scss'
import {
	checkTechnologicalConsult,
	getCommodityCategoryTree,
	getOpptyProjectInfoDetail,
} from '@/api/consult/technical'
import dayjs from '@shared/deps/dayjs'
import {
	IConsultTechnology,
	IProjectDetail,
	ITechnologyItem,
	ItemInfoVO
} from '@shared/src/views/consult-commercial-tools/compoents/apply-children/interface'
import ApplyDetailInfo from '@shared/src/views/consult-commercial-tools/compoents/apply-detail-info'
import ConsultInfo from '@shared/src/views/consult-commercial-tools/compoents/consult-info'
import { consultCommercialToolAssignCheck, consultCommercialToolAssignCheckFromPrice, consultTechnologyReplyPricingPageByItemId } from '@/api/consult/commercial-tool'

interface Item {
	key: string
	name: string
	age?: number
	address: string
}

interface EditableCellProps extends React.HTMLAttributes<HTMLElement> {
	editing: boolean
	dataIndex: string
	title: string
	inputType: 'number' | 'text'
	record: Item
	index: number
}

interface IProps {
    source?: string
	id: number
}

export default function Index(props: IProps) {
	const [projectDetail, setProjectDetail] = useState<IProjectDetail>()
	const [seriesName, setSeriesName] = useState('')
	const [commercialToolVO, setcommercialToolVO] = useState<IConsultTechnology>()
	const [technologyItem, setTechnologyItem] = useState<ItemInfoVO>()

	useEffect(() => {
        if (props?.id) {
            const api = props.source == 'price'? consultCommercialToolAssignCheckFromPrice:consultCommercialToolAssignCheck
			api(props?.id).then(async ({ data }) => {
				// console.log(data);
				let commercialToolVO = data?.commercialToolVO
				setcommercialToolVO({
					...data?.commercialToolVO,
					applicant: data?.applicationPerson,
					applicationPersonPhone: data?.applicationPersonPhone
				})
				setTechnologyItem(data?.itemInfoVO)
				if (data?.commercialToolVO?.opptyProjectId) {
					// setProjectDetail
					getOpptyProjectInfoDetail({ id: data?.commercialToolVO?.opptyProjectId }).then(({ data }) => {
						setProjectDetail({
							...data,
							id: commercialToolVO?.opptyProjectId,
							engineeringDescription: commercialToolVO?.engineeringDescription
						})
					})
				}
				const res = await getCommodityCategoryTree()
				setSeriesName(
					data?.itemInfoVO?.categoryName
						? data?.itemInfoVO?.categoryName
						: searchTreeById({ id: 1, children: res.data }, data?.itemInfoVO?.categoryId)?.name
				)
			})
		}
	}, [props?.id])
	return (
		<div className={modules['right']}>
			<ApplyDetailInfo
				itemCode={technologyItem?.code}
				code={commercialToolVO?.code}
				applicant={commercialToolVO?.applicant}
				applicationPersonPhone={commercialToolVO?.applicationPersonPhone}
				applicationTime={commercialToolVO?.applicationTime}
			/>
			<TitleBar label={'项目信息'}></TitleBar>
			<Descriptions column={3} colon={false}>
				{projectDetail && projectInfo(projectDetail)}
			</Descriptions>
			<ConsultInfo
				seriesName={seriesName}
				selectionRequirement={technologyItem?.technologyRequirement}
				isFactory={technologyItem?.isSpecifiedManufacturer}
				factoryName={technologyItem?.specifiedManufacturer}
				file={technologyItem?.file}
				consultType={commercialToolVO?.consultType}
				referConsultTechnologyId={technologyItem?.referConsultTechnologyId}
				equipmentModel={technologyItem?.equipmentModel}
				equipmentModelMaterialCode={technologyItem?.equipmentModelMaterialCode}
				consultMaterialList={technologyItem?.consultMaterialList}
				consultTechnologyReplyPricingPageByItemId={consultTechnologyReplyPricingPageByItemId}
			/>
		</div>
	)
}
