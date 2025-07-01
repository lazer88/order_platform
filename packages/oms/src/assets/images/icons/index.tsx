import Icon from '@ant-design/icons'
import type { CustomIconComponentProps } from '@ant-design/icons/lib/components/Icon'

export const PlusOutlined = (props: Partial<CustomIconComponentProps>) => {
	const iconSvg = () => (
		<svg width="1em" height="1em" viewBox="0 0 12 12" fill="currentColor">
			<path d="M7 0H5V5H0V7H5V12H7V7H12V5H7V0Z" />
		</svg>
	)
	return <Icon component={iconSvg} {...props} />
}

export const UserOutlined = (props: Partial<CustomIconComponentProps>) => {
	const iconSvg = () => (
		<svg width="1em" height="1em" viewBox="0 0 20 20" fill="currentColor">
			<path d="M11.8271 19.0035H8.25078C4.7726 19.0035 2.02441 19.0035 2.02441 17.0926V16.7453C2.02441 13.3744 4.81714 10.6317 8.25078 10.6317H11.8271C15.258 10.6317 18.0508 13.3744 18.0508 16.7453V17.0935C18.0499 19.0035 15.1662 19.0035 11.8271 19.0035ZM8.25078 11.9953C5.56987 11.9953 3.38805 14.1263 3.38805 16.7453V17.0935C3.38805 17.6408 6.67169 17.6408 8.25078 17.6408H11.8271C13.029 17.6408 16.6871 17.6408 16.6871 17.0935V16.7453C16.6871 14.1263 14.5071 11.9953 11.8271 11.9953H8.25078ZM9.85805 10.5935C7.11623 10.5935 4.88532 8.4008 4.88532 5.70716C4.88532 3.01353 7.11623 0.820801 9.85805 0.820801C12.5999 0.820801 14.8308 3.01262 14.8308 5.70716C14.8308 8.40171 12.5999 10.5935 9.85805 10.5935ZM6.24987 5.70716C6.24987 7.64898 7.86896 9.22989 9.85896 9.22989C11.849 9.22989 13.4681 7.64989 13.4681 5.70716C13.4681 3.76444 11.849 2.18444 9.85896 2.18444C7.86896 2.18444 6.24987 3.76535 6.24987 5.70716Z" />
		</svg>
	)
	return <Icon component={iconSvg} {...props} />
}

export const LockOutlined = (props: Partial<CustomIconComponentProps>) => {
	const iconSvg = () => (
		<svg width="1em" height="1em" viewBox="0 0 20 20" fill="currentColor">
			<path d="M5.625 7.50032V6.04199C5.625 3.62553 7.58333 1.66699 10 1.66699C12.4167 1.66699 14.375 3.62449 14.375 6.04199V7.50032H14.5835C15.8485 7.50032 16.875 8.52762 16.875 9.79199V16.042C16.875 17.308 15.8502 18.3337 14.5835 18.3337H5.41667C4.15146 18.3337 3.125 17.3064 3.125 16.042V9.79199C3.125 8.52595 4.14979 7.50032 5.41646 7.50032H5.625ZM6.875 7.50032H13.125V6.04199C13.125 4.31491 11.7265 2.91699 10 2.91699C8.27375 2.91699 6.875 4.31595 6.875 6.04199V7.50032ZM4.375 9.79199V16.042C4.375 16.6162 4.84208 17.0837 5.41646 17.0837H14.5833C14.7202 17.0838 14.8557 17.057 14.9822 17.0047C15.1086 16.9524 15.2235 16.8757 15.3203 16.7789C15.417 16.6822 15.4938 16.5673 15.546 16.4408C15.5983 16.3144 15.6252 16.1788 15.625 16.042V9.79199C15.625 9.21782 15.1579 8.75032 14.5835 8.75032H5.41667C5.27983 8.75016 5.1443 8.77699 5.01784 8.82928C4.89139 8.88157 4.77649 8.95829 4.67973 9.05505C4.58297 9.15181 4.50625 9.26671 4.45396 9.39317C4.40167 9.51962 4.37484 9.65515 4.375 9.79199Z" />
		</svg>
	)
	return <Icon component={iconSvg} {...props} />
}

export const PhoneOutlined = (props: Partial<CustomIconComponentProps>) => {
	const iconSvg = () => (
		<svg width="1em" height="1em" viewBox="0 0 20 20" fill="none">
			<rect x="2.65" y="1.65" width="14.7" height="16.7" rx="2.35" stroke="#503fa6" stroke-width="1.3" />
			<rect x="8" y="15" width="4" height="1.3" rx="0.65" fill="#503fa6" />
		</svg>
	)
	return <Icon component={iconSvg} {...props} />
}

export const SafetyCertificateOutlined = (props: Partial<CustomIconComponentProps>) => {
	const iconSvg = () => (
		<svg width="1em" height="1em" viewBox="0 0 20 20" fill="currentColor">
			<path
				d="M2.5 3.85684L10.0036 1.66699L17.5 3.85684V8.3477C17.5 13.0679 14.4792 17.2584 10.0011 18.7505C5.52171 17.2585 2.5 13.067 2.5 8.34562V3.85684Z"
				stroke="#503fa6"
				strokeWidth="1.25"
				strokeLinejoin="round"
				fill="none"
			/>
			<path
				d="M6.25 9.58333L9.16667 12.5L14.1667 7.5"
				stroke="#503fa6"
				strokeWidth="1.25"
				strokeLinecap="round"
				strokeLinejoin="round"
				fill="none"
			/>
		</svg>
	)
	return <Icon component={iconSvg} {...props} />
}
