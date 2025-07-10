import { Descriptions } from '@shared/deps/antd'
import { ProjectInfo } from "../config"

export default ({ data, dict }: { data: any; dict: any}) => {
    return (
		<>
			<Descriptions labelStyle={{width: 130, textAlign: 'right', display: 'block',color: '#9D9D9D',  fontWeight: 500}}>
				{!!data &&
					ProjectInfo.map(i => {
						return (
							<Descriptions.Item key={i.key} label={i.label}>
								{i.render ? i.render(data[i.key], dict, data) : data[i.key] || '--'}
							</Descriptions.Item>
						)
					})}
			</Descriptions>
		</>
	)
}