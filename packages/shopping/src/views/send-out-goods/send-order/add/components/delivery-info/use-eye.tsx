import { EyeInvisibleOutlined, EyeOutlined } from '@ant-design/icons'
import { memo, useMemo, useState } from 'react'

interface IProps {
	eyeOpen: boolean
	setEyeOpen: (v: boolean) => void
}

const RenderEye = memo((props: IProps) => {
	const { eyeOpen, setEyeOpen } = props

	const renderEyeToCheckDetail = useMemo(() => {
		return (
			<span
				style={{ fontSize: 16, cursor: 'pointer', marginLeft: 8, color: '#503fa6' }}
				onClick={() => setEyeOpen(!eyeOpen)}
			>
				{eyeOpen ? <EyeOutlined /> : <EyeInvisibleOutlined />}
			</span>
		)
	}, [eyeOpen])

	return renderEyeToCheckDetail
})

export const useEye = (): [boolean, React.ReactNode] => {
	const [eyeOpen, setEyeOpen] = useState(false)

	return [eyeOpen, <RenderEye eyeOpen={eyeOpen} setEyeOpen={setEyeOpen} />]
}
