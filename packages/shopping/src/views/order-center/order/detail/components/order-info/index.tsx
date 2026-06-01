import { useState, useEffect } from '@shared/deps/react'
import { BASE_PATH, toPath, stripPath } from '@/const'
import { useSetState } from '@shared/deps/ahooks'
import { useNavigate } from 'react-router-dom'
import TitleBar from '@/components/title-bar'
import OverLine from '@/components/overLine'
import { FormDatas, FormDatasColumns } from '../common'
import { getCompanyName, orderDetail } from '@/api/order/detail'

type props = {
	id: number
}
export default function index(props: props) {
	const { id } = props
	const navigate: any = useNavigate()
	const [oppData, setOppData] = useSetState<any>({})
	const [conData, setConData] = useSetState({})

	useEffect(() => {
		if (id) {
			init()
		}
	}, [id])
	const init = () => {
		orderDetail(id)
			.then((res: any) => {
				const { code, data } = res
				if (code === '00000') {
					setOppData(data)
					setConData(data)
					if (data.executiveSubject && data.executiveSubjectType) {
						getContractList([
							{
								id: data.executiveSubject,
								subjectType: data.executiveSubjectType
							}
						])
					}
				}
			})
			.finally(() => {})
	}
	const getContractList = async (params: any) => {
		let res: any = await getCompanyName({ companyInfoList: params })
		if (res.code == '00000') {
			let name = res.data?.find((i: any) => i.id == params[0].id)?.name
			setOppData({ executiveSubjectName: name })
		}
	}
	const participationModeOption = [
		{ value: '1', label: '总部直签' },
		{ value: '2', label: '总部代签' },
		{ value: '3', label: '总部直签工程商' },
		{ value: '4', label: '销售公司直接操作' }
	]
	const oppColumns: FormDatasColumns = [
		{
			value: 'projectCode',
			label: '项目编号：',
			span: 12,
			render: (value: string) => {
				return <span style={{ color: '#503fa6' }}>{value}</span>
			},
			click: () => {
				console.log('/order')
				// navigate(toPath('/order'))
			}
		},
		{
			value: 'projectName',
			label: '项目名称：',
			span: 12,
			render: (value: string) => {
				return <OverLine overLine={1}>{value}</OverLine>
			}
		},
		{
			value: 'participationMode',
			label: '总部参与方式：',
			span: 12,
			render: (value: string) => {
				return <span>{participationModeOption?.find(i => i.value == value)?.label}</span>
			}
		},
		{
			value: 'executiveSubjectName',
			label: '执行主体：',
			span: 12,
			render: (value: string) => {
				return <OverLine overLine={1}>{value}</OverLine>
			}
		},
		{
			value: 'invitationToBidFileName',
			label: '招标书：',
			span: 12,
			render: (value: string) => {
				return (
					<span style={{ color: '#503fa6' }}>
						<OverLine overLine={1}>{value}</OverLine>
					</span>
				)
			}
		}
		// {
		// 	value: 'name',
		// 	label: '投标书：',
		// 	span: 12,
		// 	render: (value: string) => {
		// 		return (
		// 			<span style={{ color: '#503fa6' }}>
		// 				<OverLine overLine={1}>{value}</OverLine>
		// 			</span>
		// 		)
		// 	}
		// }
	]
	const conColumns: FormDatasColumns = [
		{
			value: 'contractNo',
			label: '合同编号：',
			span: 12,
			render: (value: string) => {
				return <span style={{ color: '#503fa6' }}>{value}</span>
			},
			click: () => {
				console.log('/order')
				// navigate(toPath('/order'))
			}
		},
		{
			value: 'contractName',
			label: '合同名称：',
			span: 12,
			render: (value: string) => {
				return <OverLine overLine={1}>{value}</OverLine>
			}
		}
	]
	return (
		<>
			<TitleBar label="商机信息" />
			<FormDatas columns={oppColumns} datas={oppData} />
			<TitleBar label="合同信息" />
			<FormDatas columns={conColumns} datas={conData} />
		</>
	)
}
