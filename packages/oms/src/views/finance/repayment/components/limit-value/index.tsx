import { Tooltip } from '@shared/deps/antd'

export const limitValue = (value: string, num: number) => {
	return (
		<>
			<Tooltip color="#fff" title={<span style={{ color: '#333' }}>{value}</span>}>
				{value.length && value.length > num ? value.slice(0, num) + '...' : value}
			</Tooltip>
		</>
	)
}
