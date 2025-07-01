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

export const ShoppingCartOutlined = (props: Partial<CustomIconComponentProps>) => {
	const iconSvg = () => (
		<svg width="1em" height="1em" viewBox="0 0 16 16" fill="currentColor">
			<g clipPath="url(#clip0_74_176313)">
				<path d="M1.334 2.66732H3.04C3.464 2.66732 3.92067 3.03198 4.01267 3.44332L5.37 9.51465C5.59867 10.5387 6.59133 11.334 7.646 11.334H11.9013C12.9453 11.334 13.9513 10.5353 14.1853 9.52398L15.2833 4.78198C15.546 3.64798 14.7613 2.67198 13.5933 2.67198H9.34C9.16321 2.67201 8.99366 2.74226 8.86866 2.86728C8.74366 2.9923 8.67343 3.16186 8.67343 3.33865C8.67343 3.51544 8.74366 3.685 8.86866 3.81002C8.99366 3.93504 9.16321 4.00529 9.34 4.00532H13.5933C13.9067 4.00532 14.0533 4.18665 13.9847 4.48132L12.8867 9.22332C12.792 9.62998 12.3253 9.99998 11.9013 9.99998H7.64533C7.21533 9.99998 6.76333 9.63865 6.67067 9.22398L5.314 3.15265C5.08533 2.13198 4.08733 1.33398 3.04 1.33398H1.33333C1.24578 1.33397 1.15908 1.3512 1.07818 1.3847C0.997285 1.4182 0.92378 1.4673 0.861863 1.52921C0.799947 1.59112 0.750831 1.66461 0.717322 1.74551C0.683812 1.8264 0.666565 1.91309 0.666565 2.00065C0.666565 2.08821 0.683812 2.17491 0.717322 2.2558C0.750831 2.33669 0.799947 2.41018 0.861863 2.47209C0.92378 2.534 0.997285 2.5831 1.07818 2.6166C1.15908 2.6501 1.24578 2.66733 1.33333 2.66732H1.334Z" />
				<path d="M5.33398 13.6674C5.33398 13.9326 5.43934 14.1869 5.62688 14.3745C5.81441 14.562 6.06877 14.6674 6.33398 14.6674C6.5992 14.6674 6.85355 14.562 7.04109 14.3745C7.22863 14.1869 7.33398 13.9326 7.33398 13.6674C7.33398 13.4021 7.22863 13.1478 7.04109 12.9603C6.85355 12.7727 6.5992 12.6674 6.33398 12.6674C6.06877 12.6674 5.81441 12.7727 5.62688 12.9603C5.43934 13.1478 5.33398 13.4021 5.33398 13.6674Z" />
				<path d="M11.334 13.6674C11.334 13.9326 11.4393 14.1869 11.6269 14.3745C11.8144 14.562 12.0688 14.6674 12.334 14.6674C12.5992 14.6674 12.8536 14.562 13.0411 14.3745C13.2286 14.1869 13.334 13.9326 13.334 13.6674C13.334 13.4021 13.2286 13.1478 13.0411 12.9603C12.8536 12.7727 12.5992 12.6674 12.334 12.6674C12.0688 12.6674 11.8144 12.7727 11.6269 12.9603C11.4393 13.1478 11.334 13.4021 11.334 13.6674Z" />
			</g>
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
			<rect x="2.65" y="1.65" width="14.7" height="16.7" rx="2.35" stroke="#503fa6" strokeWidth="1.3" />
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

export const PurchaseOutlined = (props: Partial<CustomIconComponentProps>) => {
	const iconSvg = () => (
		<svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
			<path
				d="M2.5 4.99805L4 6.49805L7 3.49805"
				stroke="#503FA6"
				strokeWidth="2"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
			<path
				d="M2.5 11.998L4 13.498L7 10.498"
				stroke="#503FA6"
				strokeWidth="2"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
			<path
				d="M2.5 18.998L4 20.498L7 17.498"
				stroke="#503FA6"
				strokeWidth="2"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
			<path d="M10.5 11.998H21.5" stroke="#503FA6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
			<path d="M10.5 18.998H21.5" stroke="#503FA6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
			<path
				d="M10.4999 4.99805H21.4999"
				stroke="#503FA6"
				strokeWidth="2"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	)
	return <Icon component={iconSvg} {...props} />
}
