import { Descriptions } from '@shared/deps/antd'
import { ProjectInfo } from "../config"
import { useEffect, useMemo, useState } from '@shared/deps/react'

export default ({  dict, data }: { data: any; dict: any}) => {
    const [state, setState] = useState(data.projectInfo)

    return (
		<>
            <Descriptions labelStyle={{ width: '140px', textAlign: 'right',justifyContent: 'end',color: '#9D9D9D', fontWeight: 600}}>
				{!!data.projectInfo &&
					ProjectInfo.map(i => {
						return (
							<Descriptions.Item key={i.key} label={i.label}>
								{i.render ? i.render(state[i.key], dict, state) : state[i.key] || '--'}
							</Descriptions.Item>
						)
					})}
			</Descriptions>
		</>
	)
}