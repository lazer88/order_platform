import Icon, { CloseOutlined, InfoCircleOutlined, SettingOutlined } from '@ant-design/icons'
import { Button, Popover, Space } from 'antd'
import { createPortal } from 'react-dom'
import style from './style.module.scss'
import { RefObject, useMemo } from 'react'
import { useBoolean } from '@/hooks'
import { onMouseDown } from './until'

interface IProps {
	rejectReason: string
}

const iconSvg = () => (
	<svg width="53" height="53" viewBox="0 0 68 68" fill="none" xmlns="http://www.w3.org/2000/svg">
		<g filter="url(#filter0_ddd_963_140171)">
			<circle cx="34" cy="33" r="24" fill="white" />
			<circle cx="34" cy="33" r="23" stroke="#FAFAFA" stroke-width="2" />
		</g>
		<path
			d="M34 48C25.7155 48 19 41.2845 19 33C19 24.7155 25.7155 18 34 18C42.2845 18 49 24.7155 49 33C49 41.2845 42.2845 48 34 48ZM34 45C37.1826 45 40.2348 43.7357 42.4853 41.4853C44.7357 39.2348 46 36.1826 46 33C46 29.8174 44.7357 26.7652 42.4853 24.5147C40.2348 22.2643 37.1826 21 34 21C30.8174 21 27.7652 22.2643 25.5147 24.5147C23.2643 26.7652 22 29.8174 22 33C22 36.1826 23.2643 39.2348 25.5147 41.4853C27.7652 43.7357 30.8174 45 34 45ZM34.0795 36.6135C34.3356 36.6135 34.5892 36.6639 34.8258 36.7619C35.0624 36.8598 35.2774 37.0035 35.4585 37.1845C35.6396 37.3656 35.7833 37.5806 35.8813 37.8172C35.9793 38.0538 36.0298 38.3074 36.0298 38.5635C36.0298 38.8196 35.9793 39.0732 35.8813 39.3098C35.7833 39.5464 35.6396 39.7614 35.4585 39.9425C35.2774 40.1235 35.0624 40.2672 34.8258 40.3651C34.5892 40.4631 34.3356 40.5135 34.0795 40.5135C33.5624 40.5134 33.0664 40.308 32.7008 39.9423C32.3352 39.5766 32.1298 39.0806 32.1298 38.5635C32.1298 38.0464 32.3352 37.5504 32.7008 37.1847C33.0664 36.819 33.5624 36.6136 34.0795 36.6135ZM34 25.5C34.3978 25.5 34.7794 25.658 35.0607 25.9393C35.342 26.2206 35.5 26.6022 35.5 27V33C35.5 33.3978 35.342 33.7794 35.0607 34.0607C34.7794 34.342 34.3978 34.5 34 34.5C33.6022 34.5 33.2206 34.342 32.9393 34.0607C32.658 33.7794 32.5 33.3978 32.5 33V27C32.5 26.6022 32.658 26.2206 32.9393 25.9393C33.2206 25.658 33.6022 25.5 34 25.5Z"
			fill="url(#paint0_linear_963_140171)"
		/>
		<defs>
			<filter
				id="filter0_ddd_963_140171"
				x="0"
				y="0"
				width="68"
				height="68"
				filterUnits="userSpaceOnUse"
				color-interpolation-filters="sRGB"
			>
				<feFlood flood-opacity="0" result="BackgroundImageFix" />
				<feColorMatrix
					in="SourceAlpha"
					type="matrix"
					values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
					result="hardAlpha"
				/>
				<feMorphology radius="1" operator="erode" in="SourceAlpha" result="effect1_dropShadow_963_140171" />
				<feOffset dy="2" />
				<feGaussianBlur stdDeviation="2" />
				<feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.12 0" />
				<feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_963_140171" />
				<feColorMatrix
					in="SourceAlpha"
					type="matrix"
					values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
					result="hardAlpha"
				/>
				<feOffset dy="4" />
				<feGaussianBlur stdDeviation="2.5" />
				<feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.08 0" />
				<feBlend mode="normal" in2="effect1_dropShadow_963_140171" result="effect2_dropShadow_963_140171" />
				<feColorMatrix
					in="SourceAlpha"
					type="matrix"
					values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
					result="hardAlpha"
				/>
				<feOffset dy="1" />
				<feGaussianBlur stdDeviation="5" />
				<feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.05 0" />
				<feBlend mode="normal" in2="effect2_dropShadow_963_140171" result="effect3_dropShadow_963_140171" />
				<feBlend mode="normal" in="SourceGraphic" in2="effect3_dropShadow_963_140171" result="shape" />
			</filter>
			<linearGradient
				id="paint0_linear_963_140171"
				x1="19.1764"
				y1="18.1778"
				x2="48.8235"
				y2="47.8249"
				gradientUnits="userSpaceOnUse"
			>
				<stop stop-color="#FFB0B0" />
				<stop offset="1" stop-color="#F03C3C" />
			</linearGradient>
		</defs>
	</svg>
)

const Index: React.FC<IProps> = ({ rejectReason }) => {
	const [open, onOpen] = useBoolean(false)
	const content = useMemo(() => {
		const reasonContent = (
			<div className={style.content}>
				<div className={style['content_title']}>
					<div style={{ display: 'flex', alignItems: 'center' }}>
						<InfoCircleOutlined style={{ fontSize: '20px', color: '#F03C3C', marginRight: '16px' }} />
						<span style={{ fontSize: '16px', fontWeight: 600, color: 'rgba(0,0,0,0.85)' }}>
							驳回原因描述
						</span>
					</div>
					<div>
						<CloseOutlined
							style={{ color: '#9D9D9D', fontSize: '14px', cursor: 'pointer' }}
							onClick={onOpen.off}
						/>
					</div>
				</div>
				<div className={style['content_reason']}>{rejectReason}</div>
				<div className={style['content_footer']}>
					<Button type="primary" onClick={onOpen.off}>
						知道了
					</Button>
				</div>
			</div>
		)
		return reasonContent
	}, [rejectReason])

	return (
		<>
			<Popover
				trigger="click"
				content={content}
				open={open}
				placement="left"
				overlayClassName={style.popover}
			>
				<div className={style.reject_btn} onMouseDown={e => onMouseDown(e, onOpen.toggle)}>
					<Icon component={iconSvg} />
				</div>
			</Popover>
		</>
	)
}

export default Index
