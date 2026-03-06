import React from 'react'
import useStyle from 'antd/es/empty/style'
import cx from 'classnames'

interface FCP {
	className: string
	style: React.CSSProperties
}

const className = 'ant-empty'

const Index: React.FC<Partial<FCP>> = props => {
	const [wrapCSSVar, hashId] = useStyle(className)
	return wrapCSSVar(
		<div className={cx(hashId, className, props.className)} style={props.style}>
			<div className="ant-empty-image">
				<svg xmlns="http://www.w3.org/2000/svg" width="246" height="144" viewBox="0 0 246 144" fill="none">
					<rect opacity="0.01" width="246" height="144" fill="#D8D8D8" />
					<circle cx="176.724" cy="80" r="4" fill="url(#paint0_linear_202_30205)" />
					<rect x="83.7239" width="21" height="4" fill="url(#paint1_linear_202_30205)" />
					<rect x="79.7239" y="8" width="20" height="66" fill="url(#paint2_linear_202_30205)" />
					<rect x="61.7239" y="30" width="23" height="50" fill="url(#paint3_linear_202_30205)" />
					<path
						fillRule="evenodd"
						clipRule="evenodd"
						d="M23.5 83C23.8073 83 24.1102 82.9815 24.4078 82.9456C25.4219 85.887 28.2142 88 31.5 88C35.6421 88 39 84.6421 39 80.5C39 76.3579 35.6421 73 31.5 73C31.1927 73 30.8898 73.0185 30.5922 73.0544C29.5781 70.113 26.7858 68 23.5 68C19.804 68 16.7323 70.6736 16.1136 74.1922C13.7472 74.8626 12 77.2087 12 80C12 83.3137 14.4624 86 17.5 86C19.5709 86 21.3745 84.7514 22.3127 82.9066C22.6994 82.9681 23.096 83 23.5 83Z"
						fill="url(#paint4_linear_202_30205)"
					/>
					<path
						fillRule="evenodd"
						clipRule="evenodd"
						d="M218.747 93.2627C217.764 93.7352 216.663 94 215.5 94C215.17 94 214.846 93.9787 214.527 93.9375C213.427 95.2012 211.807 96 210 96C206.686 96 204 93.3137 204 90C204 87.2586 205.838 84.9467 208.35 84.2298C209.312 81.1974 212.149 79 215.5 79C219.503 79 222.773 82.136 222.989 86.0852C223.303 86.0292 223.627 86 223.958 86C226.996 86 229.458 88.4624 229.458 91.5C229.458 94.5376 226.996 97 223.958 97C221.537 97 219.482 95.4357 218.747 93.2627Z"
						fill="url(#paint5_linear_202_30205)"
					/>
					<path
						fillRule="evenodd"
						clipRule="evenodd"
						d="M163.724 34.4378L186.724 21V75H163.724V34.4378Z"
						fill="url(#paint6_linear_202_30205)"
					/>
					<rect x="156.724" y="50" width="14" height="29" fill="url(#paint7_linear_202_30205)" />
					<path
						fillRule="evenodd"
						clipRule="evenodd"
						d="M119.473 99.8736C119.473 99.8736 182.414 91.7175 245.957 128.989C245.957 128.989 134.02 157.844 0 128.961C55.3337 103.454 119.473 99.8736 119.473 99.8736Z"
						fill="url(#paint8_linear_202_30205)"
					/>
					<circle cx="110.724" cy="130" r="5" fill="url(#paint9_linear_202_30205)" />
					<path
						fillRule="evenodd"
						clipRule="evenodd"
						d="M58.0352 112.824L59.884 101.698L65.601 112.009L58.0352 112.824Z"
						fill="url(#paint10_linear_202_30205)"
					/>
					<path
						fillRule="evenodd"
						clipRule="evenodd"
						d="M186.018 109.268L197.308 111.445L193.967 90.9774L186.018 109.268Z"
						fill="url(#paint11_linear_202_30205)"
					/>
					<path
						fillRule="evenodd"
						clipRule="evenodd"
						d="M101.581 101.186L112 125L193.071 118.912L173.61 101.186L101.581 101.186Z"
						fill="url(#paint12_linear_202_30205)"
					/>
					<mask
						id="mask0_202_30205"
						style={{ maskType: 'luminance' }}
						maskUnits="userSpaceOnUse"
						x="107"
						y="38"
						width="27"
						height="52"
					>
						<path
							fillRule="evenodd"
							clipRule="evenodd"
							d="M107.302 48.3636L133.414 38.8335L132.652 89.0569L107.302 81.6234V48.3636Z"
							fill="white"
						/>
					</mask>
					<g mask="url(#mask0_202_30205)">
						<path
							fillRule="evenodd"
							clipRule="evenodd"
							d="M107.302 48.3636L133.414 38.8335L134.139 89.0569L107.302 81.6234V48.3636Z"
							fill="url(#paint13_linear_202_30205)"
						/>
					</g>
					<mask
						id="mask1_202_30205"
						style={{ maskType: 'luminance' }}
						maskUnits="userSpaceOnUse"
						x="132"
						y="38"
						width="36"
						height="51"
					>
						<path
							fillRule="evenodd"
							clipRule="evenodd"
							d="M167.913 46.648V80.456L132.652 88.6516L133.414 38.8335L167.913 46.648Z"
							fill="white"
						/>
					</mask>
					<g mask="url(#mask1_202_30205)">
						<path
							fillRule="evenodd"
							clipRule="evenodd"
							d="M167.913 46.648V80.456L132.652 88.6516L133.414 38.8335L167.913 46.648Z"
							fill="url(#paint14_linear_202_30205)"
						/>
					</g>
					<path
						fillRule="evenodd"
						clipRule="evenodd"
						d="M106.389 90.1786C106.365 91.2026 107.024 92.1182 108.002 92.421L141.419 102.773V57.1309L107.111 48.3629L106.389 90.1786Z"
						fill="#EBE7FF"
					/>
					<path
						fillRule="evenodd"
						clipRule="evenodd"
						d="M141.419 57.131V102.773L166.649 92.862C167.526 92.5177 168.103 91.6703 168.103 90.7274V46.8383L141.419 57.131Z"
						fill="url(#paint15_linear_202_30205)"
					/>
					<path
						fillRule="evenodd"
						clipRule="evenodd"
						d="M98.0584 61.381C97.9085 61.6749 98.059 62.034 98.3743 62.133L130.944 72.389C131.188 72.466 131.452 72.3588 131.573 72.1336C132.82 69.8219 139.301 57.9475 141.419 57.1309L107.111 48.3629C107.111 48.3629 103.611 50.5745 98.0584 61.381Z"
						fill="url(#paint16_linear_202_30205)"
					/>
					<path
						fillRule="evenodd"
						clipRule="evenodd"
						d="M141.419 57.131C143.883 58.4477 149.639 69.643 150.861 72.0626C150.991 72.3191 151.3 72.427 151.561 72.3067L177.005 60.622C177.26 60.5046 177.379 60.2119 177.282 59.9476C176.224 57.0421 168.103 46.8383 168.103 46.8383L141.419 57.131Z"
						fill="url(#paint17_linear_202_30205)"
					/>
					<mask
						id="mask2_202_30205"
						style={{ maskType: 'luminance' }}
						maskUnits="userSpaceOnUse"
						x="153"
						y="21"
						width="16"
						height="13"
					>
						<path
							fillRule="evenodd"
							clipRule="evenodd"
							d="M153.717 21H168.542V33.085H153.717V21Z"
							fill="white"
						/>
					</mask>
					<g mask="url(#mask2_202_30205)">
						<path
							fillRule="evenodd"
							clipRule="evenodd"
							d="M153.717 23.7392L168.542 20.9996L161.935 33.085L155.489 30.3454L153.717 28.09V23.7392Z"
							fill="url(#paint18_linear_202_30205)"
						/>
					</g>
					<mask
						id="mask3_202_30205"
						style={{ maskType: 'luminance' }}
						maskUnits="userSpaceOnUse"
						x="153"
						y="21"
						width="16"
						height="13"
					>
						<path
							fillRule="evenodd"
							clipRule="evenodd"
							d="M153.717 21H168.541V33.0853H153.717V21Z"
							fill="white"
						/>
					</mask>
					<g mask="url(#mask3_202_30205)">
						<path
							fillRule="evenodd"
							clipRule="evenodd"
							d="M154.684 33.0853L153.717 28.0897L168.541 20.9993L155.489 30.3457L156.813 30.9087L154.684 33.0853Z"
							fill="url(#paint19_linear_202_30205)"
						/>
					</g>
					<path
						d="M135.039 51.3937C135.039 51.3937 135.668 51.133 136.663 50.6749"
						stroke="#8B78E9"
						strokeLinecap="round"
					/>
					<path
						d="M139.721 49.1807C145.813 46.0169 154.677 40.2041 145.686 36.7701C144.905 36.4714 144.042 36.3754 143.229 36.5751C142.415 36.7754 141.562 37.2607 141.426 38.4033C141.257 39.8261 142.37 41.0984 143.795 41.2382C145.659 41.4207 148.634 40.5704 151.844 35.1647"
						stroke="#8B78E9"
						strokeLinecap="round"
						strokeDasharray="5.75 5.75"
					/>
					<path
						d="M152.675 33.6712C152.935 33.1717 153.197 32.6401 153.46 32.076"
						stroke="#8B78E9"
						strokeLinecap="round"
					/>
					<defs>
						<linearGradient
							id="paint0_linear_202_30205"
							x1="172.724"
							y1="76"
							x2="172.724"
							y2="84"
							gradientUnits="userSpaceOnUse"
						>
							<stop stopColor="white" />
							<stop offset="1" stopColor="#DCD6FF" />
						</linearGradient>
						<linearGradient
							id="paint1_linear_202_30205"
							x1="104.724"
							y1="4"
							x2="104.724"
							y2="0"
							gradientUnits="userSpaceOnUse"
						>
							<stop stopColor="white" />
							<stop offset="1" stopColor="#D5CDFF" />
						</linearGradient>
						<linearGradient
							id="paint2_linear_202_30205"
							x1="99.7239"
							y1="74"
							x2="99.7239"
							y2="8"
							gradientUnits="userSpaceOnUse"
						>
							<stop stopColor="white" />
							<stop offset="1" stopColor="#D0C7FF" />
						</linearGradient>
						<linearGradient
							id="paint3_linear_202_30205"
							x1="84.7239"
							y1="80"
							x2="84.7239"
							y2="30"
							gradientUnits="userSpaceOnUse"
						>
							<stop stopColor="white" />
							<stop offset="1" stopColor="#CEC5FF" />
						</linearGradient>
						<linearGradient
							id="paint4_linear_202_30205"
							x1="39"
							y1="88"
							x2="39"
							y2="68"
							gradientUnits="userSpaceOnUse"
						>
							<stop stopColor="white" />
							<stop offset="1" stopColor="#D5CCFE" />
						</linearGradient>
						<linearGradient
							id="paint5_linear_202_30205"
							x1="229.458"
							y1="97"
							x2="229.458"
							y2="79"
							gradientUnits="userSpaceOnUse"
						>
							<stop stopColor="white" />
							<stop offset="1" stopColor="#D5CCFE" />
						</linearGradient>
						<linearGradient
							id="paint6_linear_202_30205"
							x1="186.724"
							y1="75"
							x2="186.724"
							y2="21"
							gradientUnits="userSpaceOnUse"
						>
							<stop stopColor="white" />
							<stop offset="1" stopColor="#CEC5FF" />
						</linearGradient>
						<linearGradient
							id="paint7_linear_202_30205"
							x1="170.724"
							y1="79"
							x2="170.724"
							y2="50"
							gradientUnits="userSpaceOnUse"
						>
							<stop stopColor="white" />
							<stop offset="1" stopColor="#D4CBFF" />
						</linearGradient>
						<linearGradient
							id="paint8_linear_202_30205"
							x1="0"
							y1="98.4092"
							x2="0"
							y2="143.409"
							gradientUnits="userSpaceOnUse"
						>
							<stop stopColor="#E9E5FF" />
							<stop offset="1" stopColor="white" />
						</linearGradient>
						<linearGradient
							id="paint9_linear_202_30205"
							x1="105.724"
							y1="125"
							x2="105.724"
							y2="135"
							gradientUnits="userSpaceOnUse"
						>
							<stop stopColor="white" />
							<stop offset="1" stopColor="#DCD6FF" />
						</linearGradient>
						<linearGradient
							id="paint10_linear_202_30205"
							x1="58.0352"
							y1="101.698"
							x2="58.0352"
							y2="112.824"
							gradientUnits="userSpaceOnUse"
						>
							<stop stopColor="white" />
							<stop offset="1" stopColor="#DCD6FF" />
						</linearGradient>
						<linearGradient
							id="paint11_linear_202_30205"
							x1="186.018"
							y1="90.9774"
							x2="186.018"
							y2="111.445"
							gradientUnits="userSpaceOnUse"
						>
							<stop stopColor="white" />
							<stop offset="1" stopColor="#DCD6FF" />
						</linearGradient>
						<linearGradient
							id="paint12_linear_202_30205"
							x1="101.581"
							y1="101.186"
							x2="101.581"
							y2="125"
							gradientUnits="userSpaceOnUse"
						>
							<stop stopColor="#D1C8FF" />
							<stop offset="1" stopColor="#F3F1FF" />
						</linearGradient>
						<linearGradient
							id="paint13_linear_202_30205"
							x1="134.5"
							y1="37"
							x2="109.581"
							y2="61.2806"
							gradientUnits="userSpaceOnUse"
						>
							<stop stopColor="#C4B8FF" />
							<stop offset="0.0001" stopColor="#C0B3FF" />
							<stop offset="1" stopColor="#E3DDFE" />
						</linearGradient>
						<linearGradient
							id="paint14_linear_202_30205"
							x1="144.5"
							y1="41.5"
							x2="125.766"
							y2="59.5177"
							gradientUnits="userSpaceOnUse"
						>
							<stop stopColor="#DFD9FF" />
							<stop offset="1" stopColor="#A18EFF" />
						</linearGradient>
						<linearGradient
							id="paint15_linear_202_30205"
							x1="167.183"
							y1="48.1041"
							x2="141.604"
							y2="48.9857"
							gradientUnits="userSpaceOnUse"
						>
							<stop stopColor="#B7A9FD" />
							<stop offset="1" stopColor="#C2BBE4" />
						</linearGradient>
						<linearGradient
							id="paint16_linear_202_30205"
							x1="126.132"
							y1="51.9809"
							x2="99.6035"
							y2="64.4894"
							gradientUnits="userSpaceOnUse"
						>
							<stop stopColor="#B1A2FF" />
							<stop offset="1" stopColor="#DAD2FF" />
						</linearGradient>
						<linearGradient
							id="paint17_linear_202_30205"
							x1="147.753"
							y1="53.3101"
							x2="149.482"
							y2="69.9947"
							gradientUnits="userSpaceOnUse"
						>
							<stop stopColor="#A998FF" />
							<stop offset="1" stopColor="#EFECFF" stopOpacity="0.8" />
						</linearGradient>
						<linearGradient
							id="paint18_linear_202_30205"
							x1="157.997"
							y1="34.9164"
							x2="165.48"
							y2="27.9256"
							gradientUnits="userSpaceOnUse"
						>
							<stop stopColor="#B7A9FD" />
							<stop offset="1" stopColor="#D2C9FF" />
						</linearGradient>
						<linearGradient
							id="paint19_linear_202_30205"
							x1="158.384"
							y1="35.4963"
							x2="164.858"
							y2="26.564"
							gradientUnits="userSpaceOnUse"
						>
							<stop stopColor="#D7CFFF" />
							<stop offset="0.945576" stopColor="#B8AAFF" />
							<stop offset="1" stopColor="#B8AAFF" />
						</linearGradient>
					</defs>
				</svg>
			</div>
			<div className="ant-empty-description">暂无数据</div>
		</div>
	)
}

export default React.memo(Index)
