import useLocation from '@/hooks/use-location'
import React from '@shared/deps/react'

import { Locations } from '../interface'
import Template from '@/components/template'
import { dict, STATUS_FONT_TEXT, TABS_CODE } from '../config'
import { Typography } from '@shared/deps/antd'
import type { BaseType } from '@shared/deps/antd'

const { Link, Text } = Typography

const status: React.FC<{ code: number }> = ({ code }) => {
	const { state: HistoryState } = useLocation() as Locations
	const { tabs = TABS_CODE.CREATE } = HistoryState?.formData ?? {}
	const STATUS_TYPE: Record<string, string> = {
		2: 'success',
		3: 'danger'
	}

	const Tag = [0, 1].includes(code) ? Link : Text

	return (
		<Tag type={STATUS_TYPE[code ?? ''] as BaseType} strong>
			<Template open={tabs === TABS_CODE.CREATE} fillers={STATUS_FONT_TEXT[code]}>
				{dict.activiti_approval_status?.[code]}
			</Template>
		</Tag>
	)
}

export default status
