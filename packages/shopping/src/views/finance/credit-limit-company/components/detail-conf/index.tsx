import InlineUpload from '@/components/form-render/components/inline-upload'
import TitleBar from '@/components/title-bar'
import { downLoadFileFromID, toPrice } from '@/utils/common'
import { Descriptions } from '@shared/deps/antd'
import { useLocation } from 'react-router-dom'
import { ICompanyCreditApproveDetail } from '@/interface/credit-limit'
import { downloadCompanyCreditLimitFile } from '@/api/finance/company-credit-limit'

const DetailConf = ({ detailState, dict }: { detailState: { [key: string]: any }; dict: any }) => {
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
					render: (record: ICompanyCreditApproveDetail) => {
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
					key: 'fileVO',
					// hidden: !detailState.specialApproval,
					render: (record: ICompanyCreditApproveDetail) => {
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
											downloadCompanyCreditLimitFile
										)
									}}
									disable={true}
								/>
							</div>
						)
					}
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
							{i.list.map(
								(
									e: {
										key: string
										label: string
										span?: number
										render?: (detailState: any) => JSX.Element | string
										hidden?: boolean
									},
									eIndex: number
								) => {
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
											{e.render ? e.render(detailState) : detailState[e.key] || '/'}
										</Descriptions.Item>
									) : null
								}
							)}
						</Descriptions>
					</div>
				)
				return state?.type === 'approve' ? index === 0 ? <></> : detailTitle : detailTitle
			})}
		</>
	)
}

export default DetailConf
