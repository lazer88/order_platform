import { MinusOutlined, PlusOutlined } from '@ant-design/icons'
import { Button, InputNumber, InputNumberProps, Space } from '@shared/deps/antd'

interface FCP extends InputNumberProps<number> {
}
const InputNumberCard: React.FC<FCP> = props => {

	const { value = 1, onChange, min, max, } = props
	return (
		<Space size={0}>
			<Button
				type="text"
				onClick={() => value != null && value != void 0 && value > (min ?? 1) ? onChange?.(value - 1) : void 0
				}
			>
				<MinusOutlined />
			</Button>
			<InputNumber {...props} />
			<Button
				type="text"
				onClick={() => value != null && value != void 0 && value < (max ?? 99999) ? onChange?.(value + 1) : void 0}
			>
				<PlusOutlined />
			</Button>
		</Space>
	)
}
export default InputNumberCard
