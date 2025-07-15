import { Select } from '@shared/deps/antd'
import { useRef } from '@shared/deps/react'
import { FormInstance, Schema } from '@/components/form-render'
import { showStringByLength } from '@/utils/common'
import { useSetState } from '@shared/deps/ahooks'
import ChooseModal from '@/components/choose-modal'
import { useBoolean } from '@/hooks'
import dayjs from '@shared/deps/dayjs'
import { pageByCondition } from '@/api/monthly'
import { BaseSelectRef } from 'rc-select'

interface Props {
	addons?: {
		dataPath: string
	} & FormInstance
	options: any[]
	value?: any
	onChange: (e: any) => void
}
interface State {
	options: {
		value: number
		label: string
	}[]
}

const Index = (props: Props) => {
	const selectRef = useRef<BaseSelectRef>(null)
	const [state, setState] = useSetState<State>({
		options: []
	})
	const [showOpp, onShowOpp] = useBoolean(false)
	const chooseOppList: Schema = {
		nameLike: {
			type: 'string',
			title: '商机名称',
			max: 255,
			placeholder: '请输入商机名称',
			props: {
				allowClear: true
			}
		},
		code: {
			type: 'string',
			title: '商机编号',
			max: 18,
			placeholder: '请输入商机编号',
			props: {
				allowClear: true
			}
		}
	}

	const chooseOppColumns: any = [
		{
			title: '序号',
			dataIndex: 'id',
			width: 70,
			fixed: true,
			render: (text: string, record: any, index: number) => <div style={{ textAlign: 'center' }}>{index + 1}</div>
		},
		{
			title: '商机编号',
			dataIndex: 'code'
		},
		{
			title: '商机名称',
			dataIndex: 'name',
			render: (text: string, record: any) => showStringByLength(text, 16)
		},
		// {
		// 	title: '状态',
		// 	dataIndex: 'planStatus',
		// 	render: (text: string | number, record: any) => (
		// 		<span style={{ color: getPlanStatusColor(+text), fontWeight: 'bold' }}>
		// 			{dict?.order_month_plan_status?.find((i: any) => i.value == text)?.label}
		// 		</span>
		// 	)
		// },
		{
			title: '负责人',
			dataIndex: 'directorName'
		},
		{
			title: '创建时间',
			dataIndex: 'createdTime',
			render: (_: any, record: any) => (
				<>{record.createdTime ? dayjs(record.createdTime).format('YYYY-MM-DD HH:mm:ss') : '-'}</>
			),
			sorter: (a: any, b: any) => {
				const aTime = +new Date(a.createdTime)
				const bTime = +new Date(b.createdTime)
				return aTime - bTime
			}
		}
	]
	const onFocus = () => {
		selectRef.current?.blur()
		onShowOpp.on()
	}
	const oppSubmit = (data?: any) => {
		const obj = { value: data.id, label: data.name, code: data.code }

		setState({ options: [obj] })
		props.addons?.setValueByPath?.(props.addons?.dataPath, obj.value)
		props.addons?.setValueByPath?.('opptyInfoName', obj.label)
		props.addons?.setValueByPath?.('opptyInfoCode', obj.code)
	}

	return (
		<div style={{ width: '100%' }}>
			<Select
				ref={selectRef}
				value={props.value}
				placeholder={'请选择'}
				allowClear
				labelInValue
				open={false}
				options={state.options}
				notFoundContent={null}
				onChange={props.onChange}
				onFocus={onFocus}
			/>
			<ChooseModal
				visible={showOpp}
				title="选择商机"
				type="radio"
				searchObj={{ listType: 1, statusList: [89, 93].join(',') }}
				schemaList={chooseOppList}
				columns={chooseOppColumns}
				getList={pageByCondition}
				onClose={() => onShowOpp.off()}
				onSubmit={oppSubmit}
			></ChooseModal>
		</div>
	)
}
export default Index
