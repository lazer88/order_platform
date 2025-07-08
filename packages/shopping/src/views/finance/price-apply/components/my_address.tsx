import { CSSProperties, useEffect, useState } from '@shared/deps/react'
import { FormInstance, Schema } from '@shared/deps/form-render'
import { Cascader } from '@shared/deps/antd'
import { OptionType } from '@/store/features/counter'
import { getOptionsHandler, getStreet } from '@/views/send-out-goods/redelivery-application/create/components/receive-info-select/modal/address/utils'
import { useSelector } from 'react-redux'
import { StoreState } from '@/store'
import { useRequest } from '@shared/deps/ahooks'

type props = {
	title?: string
	placeholder?: string
	style?: CSSProperties
	addons: {
		dataPath: string
	} & FormInstance
	schema: Schema
	value?: number[]
}

export default (props: props) => {

	const { administrativeCode } = useSelector((store: StoreState) => store.counter)

	const [addressState, setAddressState] = useState<Partial<OptionType>[]>(administrativeCode?.options ?? [])

	const loadData = async (selectedOptions: any) => {
		if (selectedOptions.length != 3) return
		const targetOption = selectedOptions[selectedOptions.length - 1]
		targetOption.loading = true
		// let res: any = await getFourLevelAddress(targetOption.value)
		// targetOption.loading = false
		// targetOption.children = await handleFourAddress(res.data)
		await getStreet(targetOption.value).then(list => {
			const options: any = getOptionsHandler(addressState, targetOption.value, list)
			targetOption.children = list
			targetOption.loading = false
			setAddressState([...options])
		})
	}

	const initAddress = async () => {
		const [, , cityCode] = props.value ?? []
		const { options: _options } = administrativeCode ?? {}
		if (cityCode) {
			getStreet(Number(cityCode)).then(list => {
				const options: any = getOptionsHandler(_options, Number(cityCode), list)
				setAddressState(options ?? [])
			})
		} else {
			const options: any = getOptionsHandler(_options)
			setAddressState(options ?? [])
		}
	}
	
	const { runAsync } = useRequest(initAddress, {
		debounceWait: 200,
		manual: true
	})

	useEffect(() => {
		runAsync()
	}, [props])

	return (
		<div style={{ width: '100%' }}>
			<Cascader
				{...props}
				options={addressState}
				loadData={loadData}
			// changeOnSelect
			/>
		</div>
	)
}
