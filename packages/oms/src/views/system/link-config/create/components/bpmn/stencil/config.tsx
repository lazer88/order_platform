import React from '@shared/deps/react'
import Icon from '@ant-design/icons'
import type { CustomIconComponentProps, IconComponentProps } from '@ant-design/icons/lib/components/Icon'

const ActivitySvg: React.FC = ({ children }) => {
	return (
		<svg width={100} height={60}>
			<rect fill="#f7f5fa" stroke="#503fa6" strokeWidth="1" rx="6" ry="6" width="100" height="60"></rect>
			<image
				x="6"
				y="6"
				width="16"
				height="16"
				xlinkHref="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIAAAACACAYAAADDPmHLAAAAAXNSR0IArs4c6QAABUJJREFUeF7tnVt24yAMQE031nQH+Z12MW0WM53f7KD2xuo5zqMn0zMtAgQS9OY3IEC6SAJjHKbBfvvd75dpDc+RYc3H5fGhxtCt208dU0it4L38/v51FfUxhIfj/GsWlU0oZN1+QldPRQEgVWOR8gCgrNBUcdYGsG4/VV94gFSN4QGUNaYsznoGWrefqk6XHmC/+7NLHchH+XV9E9UN62Ga7tSTwKlR+1oJrBsAhMsnkW1/UKF5CuFQAoMLAPb3r9uszZ/1P8ji/x1qwZLWHABmvgq92Rtb9gAw+1UIOC6PWbbMqqTS44sQcdas2eiIsjLDAACMAgMAjGLJzHEAQKbiRqkGAKNYMnMcAJCpuFGqDQ+AdOu20Vbsl9xoty+Wl3e+oZ9VgJBw8bJSKC/VQWi3ry3v83gAINXCjR8HA8BV4cIZW1thMV6029eWhwdIBCpm8M//axtMW974AJxPBd9/a7iwLsf56SXVuJLyl4dbau0DQOUZKzGqZRkAAICqx9yHWwVYztYabeMB8AB4gBMDwmVgjVloKbMLD3A+xfued6Yv/h7fVf/zFNalvjHu5pJDltr9cw3AsOf5wnqotUxMBcQtAKdZL31QkTpqD+WdQOAXAOlbuB6MmdsHBxC4BGD42X8LjDEEAJA7ezXrGUIAAJqGLJFlBAEAlBhNu64BBACgbcRSeY0hAIBSg9Wo3xCCEQDQfwdfbtS83UmJ/EYQdA9A7kuLEhvEyoheO99OG8u3o/9tsgEEABCz8jf/ywAI5/sCc3c1K0MAAA0A2B7+FG1uVYQAABoBsDXjEQIAaAiARwgAoDEA3iAAAAMAPEEAAEYAeIEAAAwB8AABABgDYA0BADgAwBICAHACgBUEAOAIAAsIAMAZAK0hAACHALSEAACcAtAKAgBwDEALCADAOQClEMQOzABABwCUQAAABQaOVZWeCNJ6GzjnPAEAxKxY8H9rAHI8AQAUGDhWVQTANNU4tSw+jQwAMSsW/C8EoKCF8qoAUK7DLyUAQFy5WbeEpSQ7McLjXcwvAQBx3Y0NwPnW0Oe4GuxKxCYI+wAFtunhDiMAKDCwpKp4BkmEVSgDABWUeivSuxcAgMoA3GzObLmAeH3eoFunJgCglaavr36d2su81FLa1/N19SLYAECq1I7KaS6TxTlM5lW6Qy8DrZgBgBvNx1yclZFqtgsAACC+Rjc2QQgBNadqJdl4ADwAHuDKQMzFVZqEpmLxAHgAPAAeYH2TuKGYhyQJlGjRWRlCACGAEEAIIASInnY5894q3SEEEAIIAYQAQgAhQBBQWAYKlNRbEXIAcgByAHIAcgByAEHsIgcQKKm3IuQA5ADkAOQA5ADkAILYRQ4gUFJvRcgByAHIAcgByAHIAQSxixxAoKTeipADkAOIc4Bp+3bxdz/pFTe8HOrHT6R4ALVeA4CaKosFAQAhQB4CinG7CMADaGmyXA4eAA+AB2AjSLYRVO5vCAFqOtQSZBECYhtKX42NO4K0rH4jpzkAYT0c56eXnKEAQI7WInWaAlBg/G0YAGAPQN4HK8K6bF3PnfnXYQOAMQC5sVur2wCgpcnMHAAAKhjAWmRKDgAA1taq0D4AsBMo3gnEA1SYgdYi8QB4ADzABwMhPFjPyPbtv++kH6saPgS0V35fLQJAX/ZS7y0AqKu0L4EA0Je91HsLAOoq7UsgAPRlL/XedgnApgXxLdbqKhtK4HxcHk2XyVlPA08AdPBhZveoFB7m0BhfNgB4gUL1OzD+NoIiAC4QXD+MIPpSZqHaRqg+T2FdSk/yaCniL3yJX+qeNbXIAAAAAElFTkSuQmCC"
			/>
			<text
				fontSize="12"
				xmlSpace="preserve"
				fill="#262626"
				textAnchor="middle"
				fontFamily="Arial, helvetica, sans-serif"
				transform="matrix(1,0,0,1,50,30)"
			>
				<tspan dy="0.3em" className="v-line">
					{children}
				</tspan>
			</text>
		</svg>
	)
}

const PaySvg = () => {
	return <ActivitySvg>支付</ActivitySvg>
}

const SubmitDeliverySvg = () => {
	return <ActivitySvg>发货申请</ActivitySvg>
}

const DeliveryApprovalSvg = () => {
	return <ActivitySvg>发货审核</ActivitySvg>
}

const DeliverySvg = () => {
	return <ActivitySvg>发货</ActivitySvg>
}

const GatewaySvg = () => {
	return (
		<svg width={56} height={56}>
			<polygon fill="#f7f5fa" stroke="#503fa6" strokeWidth="2" points="0 27.5 27.5 0 55 27.5 27.5 55"></polygon>
			<text
				fontSize="40"
				xmlSpace="preserve"
				fill="#503fa6"
				textAnchor="middle"
				fontFamily="Arial, helvetica, sans-serif"
				transform="matrix(1,0,0,1,27.5,27.5)"
			>
				<tspan dy="0.3em" className="v-line">
					+
				</tspan>
			</text>
		</svg>
	)
}

interface IFCP extends CustomIconComponentProps {
	component: IconComponentProps['component']
}

const Icons: React.FC<Partial<IFCP>> = props => {
	return <Icon {...props} />
}

const list = [
	{
		svg: PaySvg,
		node: {
			shape: 'activity',
			width: 100,
			height: 60,
			data: {
				code: 'pay'
			},
			label: '支付'
		}
	},
	{
		svg: SubmitDeliverySvg,
		node: {
			shape: 'activity',
			width: 100,
			height: 60,
			data: {
				code: 'submitDeliveryOrder'
			},
			label: '发货申请'
		}
	},
	{
		svg: DeliveryApprovalSvg,
		node: {
			shape: 'activity',
			width: 100,
			height: 60,
			data: {
				code: 'deliveryOrderApproval'
			},
			label: '发货审核'
		}
	},
	{
		svg: DeliverySvg,
		node: {
			shape: 'activity',
			width: 100,
			height: 60,
			data: {
				code: 'delivery'
			},
			label: '发货'
		}
	},
	{
		svg: GatewaySvg,
		node: {
			shape: 'gateway',
			width: 58,
			height: 58,
			data: {
				code: 'gateway'
			}
		}
	}
]

export { Icons, list }
