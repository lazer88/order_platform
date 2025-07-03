import InlineUpload from '@/components/form-render/components/inline-upload'
import TitleBar from '@/components/title-bar'
import { downLoadFileFromID, downloadFileFromStream, showStringByLength, toPrice } from '@/utils/common'
import { Descriptions } from '@shared/deps/antd'
import { useLocation } from 'react-router-dom'
import dayjs from '@shared/deps/dayjs'
import { financeFileDownLoad } from '@/api/finance/price-apply'
import { IProjectCreditApproveDetail } from '@/interface/credit-limit'
import { downloadProjectCreditLimitFile } from '@/api/finance/project-credit-limit'

const DetailConf = ({ detailState, dict }: { detailState: any; dict: any }) => {
	const { state } = useLocation()

	const detailConf = [
		{
			title: '申请信息',
			list: [
				{
					label: '客户名称',
					key: 'customerName',
					span: 3
				},
				{
					label: '合同名称',
					key: 'contractName',
					span: 1
				},
				{
					label: '合同编号',
					key: 'contractNo',
					span: 1
				},
				{
					label: '合同设备总价(元)',
					key: 'contractDeviceTotalPrice',
					span: 1
				},
				{
					label: '账户名称',
					key: 'accountType',
					render: (record: { [key: string]: string }) =>
						dict.finance_wallet_account_type && record.accountType
							? dict.finance_wallet_account_type[record.accountType]
							: ''
				},
				{
					label: '申请类型',
					key: 'applicationType',
					render: (record: { [key: string]: string }) =>
						dict.finance_credit_limit_application_type && record.applicationType
							? dict.finance_credit_limit_application_type[record.applicationType]
							: ''
				},
				{
					label: '申请额度(元)',
					key: 'applicationLimit',
					render: (record: IProjectCreditApproveDetail) => {
						return <span style={{ color: '#f59a23' }}>¥ {toPrice(record.applicationLimit)}</span>
					}
				},
				{
					label: '申请原因',
					key: 'applicationReason',
					span: 24
				},
				{
					label: '附件',
					key: 'file',
					// hidden: !detailState.specialApproval,
					render: (record: IProjectCreditApproveDetail) => {
						if (!record?.file) {
							return '/'
						}
						const name = record.file?.name ?? ''
						const newName = [name.slice(0, name.lastIndexOf('.')), name.slice(name.lastIndexOf('.'))]
						return (
							<div style={{ width: '100%' }}>
								<InlineUpload
									maxNum={1}
									singleMaxSize={10}
									singleDocumentMaxSize={100}
									allMaxSize={100}
									value={[
										{
											name: name,
											customName:
												newName[0].length > 12
													? `...${newName[0].slice(newName[0].length - 12)}${newName[1]}`
													: record.file?.name ?? '',
											size: 0,
											id: record.file?.id,
											src: ''
										}
									]}
									downloadFileFromID={(id: number) => {
										downLoadFileFromID(
											{ fileId: id, id: record?.id },
											name,
											downloadProjectCreditLimitFile
										)
									}}
									disable={true}
								/>
							</div>
						)
					}
				}
			]
		},
		{
			title: '项目信息',
			list: [
				{
					label: '商机名称',
					key: 'opptyName',
					span: 2,
					render: (record: IProjectCreditApproveDetail) => record.projectInfo?.opptyName
				},
				{
					label: '商机编号',
					key: 'opptyCode',
					span: 2,
					render: (record: IProjectCreditApproveDetail) => record.projectInfo?.opptyCode
				},
				{
					label: '项目名称',
					key: 'projectName',
					span: 2,
					render: (record: IProjectCreditApproveDetail) => record.projectInfo?.projectName
				},
				{
					label: '项目编号',
					key: 'projectCode',
					span: 2,
					render: (record: IProjectCreditApproveDetail) => record.projectInfo?.projectCode
				}
			]
		}
	]

	return (
		<>
			{detailConf.map((i, index: number) => {
				const detailTitle = (
					<div key={index}>
						<TitleBar label={i.title} />
						<Descriptions column={3} colon>
							{i.list.map((e: any, eIndex: number) => {
								return !e.hidden ? (
									<Descriptions.Item
										key={eIndex}
										styles={{
                                            label: {
                                                color: '#9D9D9D',
                                                justifyContent: 'right',
                                                width: 170
                                            }
										}}
										span={e.span ? e.span : 1}
										label={e.label}
									>
										{e.render && detailState
											? e.render(detailState) || '/'
											: detailState?.[e.key] || '/'}
									</Descriptions.Item>
								) : null
							})}
						</Descriptions>
					</div>
				)
				return state?.type === 'approve' ? index === 0 ? <></> : detailTitle : detailTitle
			})}
		</>
	)
}

export default DetailConf
