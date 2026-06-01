import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import modules from './index.module.scss'
import { useEffect, FC, useMemo } from '@shared/deps/react'

import { getDictDetails, showStringByLength } from '@/utils/common'

import ScrollBar from 'react-custom-scrollbars'
import Approve from '../components/approve'
import { CREDIT_LIMIT_CONFIG } from './config'
import dayjs from '@shared/deps/dayjs'
import { Col, Row } from '@shared/deps/antd'
import { COMPANY_CREDIT_LIMIT_PERMISSION } from '../../credit-limit-company/company/config'
import { PROJECT_CREDIT_LIMIT_PERMISSION } from '../../credit-limit-project/project/config'
import { CREDIT_LIMIT_TYPE } from '../config'
import { ObjectMapStructure } from '@/utils/dict.handler'

const dict = await getDictDetails(
	`finance_credit_limit_application_status,finance_credit_limit_handle_status,finance_wallet_account_type,finance_credit_limit_application_type,tool_status,contract_type`,
	false,
	ObjectMapStructure
)

interface IProps {
	type: CREDIT_LIMIT_TYPE
}

const Approval: FC<IProps> = ({ type }) => {
	const { state } = useLocation()
	const navigate = useNavigate()
	const [detailState, setDetailState] = useSetState<any>({})

	const config = useMemo(() => {
		return CREDIT_LIMIT_CONFIG[type]
	}, [type])

	const navigateTo = useMemo(() => {
		return type === CREDIT_LIMIT_TYPE.COMPANY
			? COMPANY_CREDIT_LIMIT_PERMISSION.PAGE
			: PROJECT_CREDIT_LIMIT_PERMISSION.PAGE
	}, [type])

	const getDetailInfo = useMemoizedFn(async () => {
		if (state.id) {
			config.getApi(state.id).then(({ data }) => {
				setDetailState(data)
			})
		} else {
			navigate(navigateTo)
		}
	})

	useEffect(() => {
		// 简要信息
		getDetailInfo()
	}, [])

	const renderHeader = useMemo(() => {
		if (!detailState) {
			return null
		}
		const headerConfig = [
			{
				label: '申请人',
				key: 'createdByName',
				render: (record: { [key: string]: string }) => showStringByLength(record.createdByName, 5)
			},
			{
				label: '申请时间',
				key: 'createdTime',
				render: (record: { [key: string]: string }) => (
					<>{record.createdTime ? dayjs(record.createdTime).format('YYYY-MM-DD HH:mm:ss') : '--'}</>
				)
			}
		]
		return (
			<div className={modules.header}>
				<Row gutter={32}>
					{headerConfig.map(i => {
						return (
							<Col key={i.key} className={modules['header-col']} span={3}>
								<div className={modules['header-title']}>{i.label}</div>
								<div className={modules['header-value']}>{i.render(detailState)}</div>
							</Col>
						)
					})}
				</Row>
			</div>
		)
	}, [detailState])

	return (
		<>
			<ScrollBar autoHide style={{ width: 'calc(100% - 10px)', height: 'calc(100vh - 196px)' }}>
				<div className={modules.operation} style={{ marginLeft: '16px' }}>
					<span className={modules.headName}>商用信用账户</span>
				</div>
				{renderHeader}
				<config.detailComponent detailState={detailState} dict={dict} />
				<Approve navigateTo={navigateTo}></Approve>
			</ScrollBar>
		</>
	)
}

export default Approval
