import { getOpptyDetail } from "@/api/consult/price"
import { Descriptions } from '@shared/deps/antd'
import { ProjectInfo } from "../config"
import { useEffect, useMemo, useState } from '@shared/deps/react'

export default ({ id, dict }: { id: number; dict: any}) => {
    const [state, setState] = useState()

    const getDetail = async () => {
        const res = await getOpptyDetail({ id: id })
        setState(res.data)
    }
    useEffect(() => {
        id && getDetail()
    }, [id])
    return (
		<>
			<Descriptions labelStyle={{width: 130, textAlign: 'right', display: 'block',color: '#9D9D9D',  fontWeight: 600}}>
				{!!state &&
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