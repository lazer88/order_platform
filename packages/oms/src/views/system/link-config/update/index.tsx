import React, { useEffect } from '@shared/deps/react'
import { useSetState } from '@shared/deps/ahooks'
import { Spin } from '@shared/deps/antd'
import { getNewVersionInfo, getHistoryVersionInfo } from '@/api/system/line-config'
import { FCP, State } from './interface'
import Create, { CreateLinkContext } from '../create'
import { LinkInfo } from '../see/interface'
import { linkInfoHandler } from '../see/utils'

const Index: React.FC<FCP> = props => {
	const [state, setState] = useSetState<State>({ loading: true, linkInfo: {}, linkNodes: [] })

	useEffect(() => {
		const getLinkIngo = async <T = any,>() => {
			if (props.version) {
				return await getHistoryVersionInfo<T>({ linkVersionId: props.id })
			} else {
				return await getNewVersionInfo<T>({ linkId: props.id })
			}
		}
		getLinkIngo<LinkInfo | null>()
			.then(({ data }) => {
				const { linkInfo, linkNodes } = linkInfoHandler(data)
				setState({ linkInfo, linkNodes })
			})
			.finally(() => {
				setState({ loading: false })
			})
	}, [])
	return (
		<Spin spinning={state.loading}>
			<CreateLinkContext.Provider value={state}>
				<Create />
			</CreateLinkContext.Provider>
		</Spin>
	)
}

export default Index
