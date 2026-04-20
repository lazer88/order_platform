import { showFileStringByLength, showStringByLength } from '@shared/src/utils/common'
import { downloadFileFromUrl } from '@shared/src/utils'
import { DownloadOutlined } from '@ant-design/icons'

type File = {
	id: number
	ossUrl: string
	name: string
}

const getFileByUrl = (arr: File[]) => {
	if (arr?.length === 0) return null
	return (
		<>
			{arr.map(i => {
				return (
					<span style={{ backgroundColor: '#f5f4fb', padding: '2px 6px' }}>
						{showFileStringByLength(i.name, 12)}
						<span
							style={{ marginLeft: ' 6px', color: '#503fa6' }}
							onClick={() => downloadFileFromUrl(i.ossUrl, i.name)}
						>
							<DownloadOutlined />
						</span>
					</span>
				)
			})}
		</>
	)
}

export const contractColumns = [
	{
		value: 'fileList',
		label: '报告内容特殊要求：',
		span: 8,
		render: (value: File[]) => getFileByUrl(value)
	},
	{
		value: 'contractNo',
		label: '合同编号：',
		span: 8,
		render: (text: string) => {
			if (!text) return null
			return <span>{showStringByLength(text, 12)}</span>
		}
	},
	{
		value: 'primaryAccountCode',
		label: '业务伙伴代码：',
		span: 8
	},
	{
		value: 'secondaryAccountCode',
		label: '二级账户代码：',
		span: 8
	},
	{
		value: 'contractName',
		label: '合同名称：',
		span: 8,
		render: (value: string) => {
			return <span>{value}</span>
		}
	},
	{
		value: 'partyAName',
		label: '合同甲方：',
		span: 8
	},
	{
		value: 'partyBName',
		label: '合同乙方：',
		span: 8
	},
	{
		value: 'partyCName',
		label: '合同丙方：',
		span: 8
	},
	{
		value: 'partyDName',
		label: '合同丁方：',
		span: 8
	},
	{
		value: 'partyEName',
		label: '合同戌方：',
		span: 8
	},
	{
		value: 'partyList',
		label: '其他合同签约方：',
		span: 8,
		render: (text: string) => {
			if (text == null) return null
			return <span>{showStringByLength(text, 12)}</span>
		}
	}
]

export const handleContract = (data: any) => {
	const orderLink = data?.orderLinkContractDTO
	const signTypeDTO = orderLink?.contractSignTypeDTO
	const detailList = signTypeDTO?.contractSignTypeDetailDTOList
	const partyList = detailList?.length
		? detailList.map((item: { partyName: string }) => item.partyName).join(',')
		: null
	const contractData = {
		...orderLink,
		...signTypeDTO,
		partyList,
		fileList: data?.fileList ?? [],
		contractNo: orderLink?.companyNo ?? orderLink?.contractNo,
		primaryAccountCode: data?.primaryAccountCode ?? null,
		secondaryAccountCode: data?.secondaryAccountCode ?? null
	}

	return {
		...data,
		orderLinkOppty: {
			...(data.orderLinkOppty ?? {}),
			...contractData
		}
	}
}
