import { Select } from '@shared/deps/antd'
import { FC, useRef } from '@shared/deps/react'
import { BaseSelectRef } from 'rc-select'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import ChooseModal, { IChooseModalProps } from '@/components/choose-modal'
import { deliverySelectProductKeys } from '../../config'

interface IProps extends Partial<Omit<IChooseModalProps, 'visible' | 'onClose' | 'onSubmit'>> {
	onChange?: any
	value?: any
	placeholder?: string
	// ...
}

const ChooseModalSelect: FC<IProps> = ({ onChange, value, placeholder = '请选择', keyName, type = 'radio', ...restProps }) => {
	const selectRef = useRef<BaseSelectRef>(null)
	const [chooseModalData, setChooseModalData] = useSetState({
		visible: false
	})

	const handleFocus = useMemoizedFn(() => {
		selectRef.current?.blur()
		setChooseModalData({
			visible: true
		})
	})

	const handleCloseChooseModal = useMemoizedFn(() => {
		setChooseModalData({
			visible: false
		})
	})

	const handleSelectModalGoods = useMemoizedFn((data: any) => {
        console.log('data', data)
		onChange?.(data)
		handleCloseChooseModal()
	})

	return (
		<>
			<Select
				ref={selectRef}
				value={value}
				placeholder={placeholder}
				allowClear
				labelInValue
				open={false}
				mode={type === 'checkbox' ? 'multiple' : undefined}
				showSearch
				notFoundContent={null}
				onChange={onChange}
				onFocus={handleFocus}
			/>
			<ChooseModal
				keyName={keyName}
				visible={chooseModalData.visible}
				onClose={handleCloseChooseModal}
				onSubmit={handleSelectModalGoods}
				showReset
				type={type}
				{...restProps as any}
				cancelButtonProps={{
					type: 'primary',
					ghost: true
				}}
			/>
		</>
	)
}

export default ChooseModalSelect
