import Template from '@/components/template'
import { showStringByLength } from '@/utils/common'
import { getDictDetails, ObjectMapStructure } from '@/utils/dict.handler'
import { ICommodityTableItem } from '@/views/send-out-goods/send-order/add/interface'
import { Descriptions, Form, Popover } from '@shared/deps/antd'
import React, { FC, useMemo } from '@shared/deps/react'

interface IProps {
	record: ICommodityTableItem
}

const dict = await getDictDetails(
	'order_delivery_type,oppty_participation_mode,oppty_project_type',
	false,
	ObjectMapStructure
)

const OpptyProjectInfo: FC<IProps> = (props: IProps) => {
	const { record } = props
	const { opptyProjectInfoDTO } = record ?? {}
	const {
		projectCode,
		name,
		participationMode,
		projectType,
		contractUnitName,
		executiveSubjectName,
		opptyProjectAddressDTOS
	} = opptyProjectInfoDTO ?? {}

	const address = useMemo(() => {
		let address: string[] = []
		opptyProjectAddressDTOS?.forEach(
			(i: { provinceName: string; cityName: string; downtownName: string; detailAdress: string }) => {
				const { provinceName, cityName, downtownName, detailAdress } = i
				address.push(`${provinceName}${cityName}${downtownName}${detailAdress}`)
			}
		)
		return address
	}, [opptyProjectAddressDTOS])

	const content = useMemo(() => {
		return (
			<div style={{ width: '400px' }}>
				<Descriptions column={1}>
					<Descriptions.Item label="项目编号">{projectCode}</Descriptions.Item>
					<Descriptions.Item label="项目名称">{name}</Descriptions.Item>
					<Descriptions.Item label="总部参与方式">
						{dict.oppty_participation_mode[participationMode ?? '']}
					</Descriptions.Item>
					<Descriptions.Item label="项目类型">{dict.oppty_project_type[projectType ?? '']}</Descriptions.Item>
					<Descriptions.Item label="合同单位">{contractUnitName}</Descriptions.Item>
					<Descriptions.Item label="执行单位">{executiveSubjectName}</Descriptions.Item>
					<Descriptions.Item label="项目地址">{address.join(',')}</Descriptions.Item>
				</Descriptions>
			</div>
		)
	}, [projectCode, name, participationMode, projectType, contractUnitName, executiveSubjectName])

	return (
		<Template open={Object.keys(opptyProjectInfoDTO ?? {})?.length > 0} fillers={<>--</>}>
			<Popover content={content} placement="topLeft">
				<span>{projectCode}</span>
			</Popover>
		</Template>
	)
}

export default React.memo(OpptyProjectInfo)
