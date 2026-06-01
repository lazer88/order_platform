import useLocation from '@/hooks/use-location'
import React, { useEffect, useMemo, useRef } from '@shared/deps/react'
import { useSetState } from '@shared/deps/ahooks'
import { Button, Space, Table } from '@shared/deps/antd'
import { EyeInvisibleOutlined, EyeOutlined } from '@ant-design/icons'
import { getColumnsHandler } from './utils'
import { Columns, FCP, State } from './interface'
import { space } from '@/const'
import { DELIVERY_TYPE, INFO_UPDATE_STATUS } from './modal/config'
import Modal, { RFP } from './modal'
import _ from '@shared/deps/lodash'

import { Locations } from '../../interface'
import { COMPONENT_ACTION } from '../../config'

const { UPDATE } = INFO_UPDATE_STATUS

const Index: React.FC<Partial<FCP>> = props => {
	const modalRef = useRef<RFP>(null)
	const { index, deliveryType } = props.dependent ?? {}
	const { state: History } = useLocation() as Locations
	const [state, setState] = useSetState<Partial<State>>({})

	const title = useMemo(() => {
		return `管理${deliveryType === DELIVERY_TYPE.SELF_PICKUP ? '自提' : '收货'}人信息`
	}, [deliveryType])

	const columns = useMemo(() => {
		return getColumnsHandler(deliveryType, state.view)
	}, [deliveryType, state.view])

	const dataSource = useMemo(() => {
		return props.value ? [props.value] : []
	}, [props.value])

	const onUpdate = (params?: Partial<Columns>, updateStatus: INFO_UPDATE_STATUS = UPDATE) => {
		const { action = COMPONENT_ACTION.CREATE } = History ?? {}
		const { CREATE } = COMPONENT_ACTION
		const { value, onChange } = props
		const isCreate = action === CREATE
		const INFO_UPDATE = (!_.isEqual(value, params) && index === 0) || (value?.id && !_.isEqual(value, params))
		// 数据变更并且是第一个，则更新
		if (updateStatus === UPDATE || (isCreate && !value?.id && INFO_UPDATE)) {
			onChange?.(params)
		}
	}

	const onDeliveryTypeChange = () => {
		if (deliveryType) {
			setState({ loading: true })
			modalRef.current?.init(deliveryType).then(() => {
				// 组件销毁后不再执行
				setState({ loading: false })
			})
		}
	}

	useEffect(onDeliveryTypeChange, [deliveryType])

	return (
		<Space size={space.size} direction="vertical" style={{ width: '100%' }}>
			<Space>
				<Button type="primary" loading={state.loading} onClick={() => setState({ open: true })}>
					{title}
				</Button>
				<Button
					type="text"
					icon={state.view ? <EyeOutlined /> : <EyeInvisibleOutlined />}
					onClick={() => setState({ view: !state.view })}
				/>
			</Space>
			<Table rowKey={'id'} loading={state.loading} columns={columns} dataSource={dataSource} pagination={false} />
			<Modal
				ref={modalRef}
				id={props.value?.id}
				title={title}
				open={state.open}
				view={state.view}
				dependent={{ ...props.dependent, value: props.value }}
				onCancel={() => setState({ open: false })}
				onUpdate={onUpdate}
			/>
		</Space>
	)
}

export default Index
