import { useEffect } from '@shared/deps/react'
import { ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import { useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import type { CounterState } from '@/store/features/counter'
import { Button, Spin } from '@shared/deps/antd'
import modules from './error.module.scss'

export default () => {
	const navigate = useNavigate()
	const { LAYOUTS_LOADING, routes } = useSelector((state: { counter: CounterState }) => state.counter)
	return (
		<Spin spinning={LAYOUTS_LOADING} tip="正在加载中、请稍候..." size="large">
			{!LAYOUTS_LOADING && (
				<div className={`${modules.box}`}>
					<div className={modules.content}>
						<svg
							xmlns="http://www.w3.org/2000/svg"
							width="246"
							height="144"
							viewBox="0 0 246 144"
							fill="none"
						>
							<rect opacity="0.01" width="246" height="144" fill="#D8D8D8" />
							<circle cx="176.724" cy="80" r="4" fill="url(#paint0_linear_202_30204)" />
							<rect x="83.7239" width="21" height="4" fill="url(#paint1_linear_202_30204)" />
							<rect x="79.7239" y="8" width="20" height="66" fill="url(#paint2_linear_202_30204)" />
							<rect x="61.7239" y="30" width="23" height="50" fill="url(#paint3_linear_202_30204)" />
							<path
								fillRule="evenodd"
								clipRule="evenodd"
								d="M23.5 83C23.8073 83 24.1102 82.9815 24.4078 82.9456C25.4219 85.887 28.2142 88 31.5 88C35.6421 88 39 84.6421 39 80.5C39 76.3579 35.6421 73 31.5 73C31.1927 73 30.8898 73.0185 30.5922 73.0544C29.5781 70.113 26.7858 68 23.5 68C19.804 68 16.7323 70.6736 16.1136 74.1922C13.7472 74.8626 12 77.2087 12 80C12 83.3137 14.4624 86 17.5 86C19.5709 86 21.3745 84.7514 22.3127 82.9066C22.6994 82.9681 23.096 83 23.5 83Z"
								fill="url(#paint4_linear_202_30204)"
							/>
							<path
								fillRule="evenodd"
								clipRule="evenodd"
								d="M218.747 93.2627C217.764 93.7352 216.663 94 215.5 94C215.17 94 214.846 93.9787 214.527 93.9375C213.427 95.2012 211.807 96 210 96C206.686 96 204 93.3137 204 90C204 87.2586 205.838 84.9467 208.35 84.2298C209.312 81.1974 212.149 79 215.5 79C219.503 79 222.773 82.136 222.989 86.0852C223.303 86.0292 223.627 86 223.958 86C226.996 86 229.458 88.4624 229.458 91.5C229.458 94.5376 226.996 97 223.958 97C221.537 97 219.482 95.4357 218.747 93.2627Z"
								fill="url(#paint5_linear_202_30204)"
							/>
							<path
								fillRule="evenodd"
								clipRule="evenodd"
								d="M163.724 34.4378L186.724 21V75H163.724V34.4378Z"
								fill="url(#paint6_linear_202_30204)"
							/>
							<rect x="156.724" y="50" width="14" height="29" fill="url(#paint7_linear_202_30204)" />
							<path
								fillRule="evenodd"
								clipRule="evenodd"
								d="M119.473 99.8736C119.473 99.8736 182.414 91.7175 245.957 128.989C245.957 128.989 134.02 157.844 0 128.961C55.3337 103.454 119.473 99.8736 119.473 99.8736Z"
								fill="url(#paint8_linear_202_30204)"
							/>
							<circle cx="110.724" cy="130" r="5" fill="url(#paint9_linear_202_30204)" />
							<path
								fillRule="evenodd"
								clipRule="evenodd"
								d="M58.0352 112.824L59.884 101.698L65.601 112.01L58.0352 112.824Z"
								fill="url(#paint10_linear_202_30204)"
							/>
							<path
								fillRule="evenodd"
								clipRule="evenodd"
								d="M186.018 109.268L197.308 111.445L193.967 90.9774L186.018 109.268Z"
								fill="url(#paint11_linear_202_30204)"
							/>
							<path
								fillRule="evenodd"
								clipRule="evenodd"
								d="M101.581 101.186L112 125L193.071 118.912L173.61 101.186L101.581 101.186Z"
								fill="url(#paint12_linear_202_30204)"
							/>
							<path
								fillRule="evenodd"
								clipRule="evenodd"
								d="M113.867 12.4997C114.091 12.9794 114.022 13.5215 113.733 13.9288L113.977 14.451C117.893 12.9737 122.155 14.3175 123.854 17.631C121.354 17.8491 118.537 18.6067 115.726 19.9174C112.915 21.228 110.524 22.8995 108.75 24.6741C107.304 21.2427 109.014 17.1141 112.663 15.0638L112.419 14.5416C111.922 14.5007 111.462 14.205 111.239 13.7252C110.905 13.0094 111.223 12.1547 111.948 11.8163C112.674 11.4778 113.533 11.7838 113.867 12.4997Z"
								fill="url(#paint13_linear_202_30204)"
							/>
							<path
								fillRule="evenodd"
								clipRule="evenodd"
								d="M135.45 20.1878C137.787 25.1988 132.474 32.6218 123.583 36.7676C114.693 40.9134 105.591 40.212 103.254 35.201C100.918 30.19 106.231 22.767 115.121 18.6212C124.012 14.4754 133.114 15.1768 135.45 20.1878ZM117.618 21.4021C117.868 21.939 117.63 22.58 117.086 22.8338C116.541 23.0876 115.897 22.8581 115.647 22.3212C115.396 21.7843 115.635 21.1433 116.179 20.8895C116.723 20.6357 117.368 20.8652 117.618 21.4021ZM121.33 21.6435C121.875 21.3897 122.113 20.7487 121.863 20.2118C121.612 19.6749 120.968 19.4454 120.424 19.6993C119.879 19.9531 119.641 20.5941 119.891 21.131C120.142 21.6679 120.786 21.8973 121.33 21.6435ZM126.383 20.4709C126.633 21.0078 126.395 21.6488 125.851 21.9026C125.306 22.1564 124.662 21.927 124.412 21.3901C124.161 20.8532 124.4 20.2122 124.944 19.9584C125.488 19.7045 126.133 19.934 126.383 20.4709ZM113.446 25.3202C113.99 25.0664 114.228 24.4254 113.978 23.8885C113.728 23.3516 113.083 23.1221 112.539 23.376C111.995 23.6298 111.756 24.2708 112.007 24.8077C112.257 25.3446 112.901 25.574 113.446 25.3202ZM110.942 27.6711C111.192 28.208 110.954 28.849 110.41 29.1028C109.866 29.3566 109.221 29.1272 108.971 28.5903C108.721 28.0534 108.959 27.4124 109.503 27.1586C110.048 26.9047 110.692 27.1342 110.942 27.6711ZM119.201 27.3704C121.494 26.3014 123.734 25.4884 125.751 24.9537C124.199 23.713 121.129 23.7099 118.143 25.1021C115.158 26.4942 113.187 28.8478 113.14 30.8345C114.846 29.633 116.909 28.4393 119.201 27.3704Z"
								fill="url(#paint14_linear_202_30204)"
							/>
							<path
								fillRule="evenodd"
								clipRule="evenodd"
								d="M125.751 24.9536L155.007 44.681L109.791 59.352L113.14 30.8344C113.14 30.8344 116.048 28.8406 119.201 27.3704C122.354 25.9002 125.751 24.9536 125.751 24.9536Z"
								fill="url(#paint15_linear_202_30204)"
							/>
							<path
								d="M108.772 54.7801H114.657V80.5201H120.487V85.6351H114.657V94.0501H108.552V85.6351H89.5772V79.5301L108.772 54.7801ZM108.387 62.9201L94.8022 80.5201H108.552V62.9201H108.387ZM138.011 54.0101C142.594 54.0101 146.169 55.9168 148.736 59.7301C151.156 63.3601 152.366 68.2551 152.366 74.4151C152.366 80.5751 151.156 85.4701 148.736 89.1001C146.132 92.9134 142.557 94.8201 138.011 94.8201C133.391 94.8201 129.816 92.9134 127.286 89.1001C124.866 85.4701 123.656 80.5751 123.656 74.4151C123.656 68.2551 124.866 63.3601 127.286 59.7301C129.779 55.9168 133.354 54.0101 138.011 54.0101ZM138.011 59.4551C134.857 59.4551 132.657 61.1968 131.411 64.6801C130.531 67.0268 130.091 70.2718 130.091 74.4151C130.091 78.4851 130.531 81.7301 131.411 84.1501C132.694 87.6334 134.894 89.3751 138.011 89.3751C141.091 89.3751 143.291 87.6334 144.611 84.1501C145.491 81.7301 145.931 78.4851 145.931 74.4151C145.931 70.2718 145.491 67.0268 144.611 64.6801C143.291 61.1968 141.091 59.4551 138.011 59.4551ZM174.729 54.7801H180.614V80.5201H186.444V85.6351H180.614V94.0501H174.509V85.6351H155.534V79.5301L174.729 54.7801ZM174.344 62.9201L160.759 80.5201H174.509V62.9201H174.344Z"
								fill="url(#paint16_linear_202_30204)"
							/>
							<path
								d="M106.272 54.73H112.157V80.47H117.987V85.585H112.157V94H106.052V85.585H87.0772V79.48L106.272 54.73ZM105.887 62.87L92.3022 80.47H106.052V62.87H105.887ZM135.511 53.96C140.094 53.96 143.669 55.8667 146.236 59.68C148.656 63.31 149.866 68.205 149.866 74.365C149.866 80.525 148.656 85.42 146.236 89.05C143.632 92.8633 140.057 94.77 135.511 94.77C130.891 94.77 127.316 92.8633 124.786 89.05C122.366 85.42 121.156 80.525 121.156 74.365C121.156 68.205 122.366 63.31 124.786 59.68C127.279 55.8667 130.854 53.96 135.511 53.96ZM135.511 59.405C132.357 59.405 130.157 61.1467 128.911 64.63C128.031 66.9767 127.591 70.2217 127.591 74.365C127.591 78.435 128.031 81.68 128.911 84.1C130.194 87.5833 132.394 89.325 135.511 89.325C138.591 89.325 140.791 87.5833 142.111 84.1C142.991 81.68 143.431 78.435 143.431 74.365C143.431 70.2217 142.991 66.9767 142.111 64.63C140.791 61.1467 138.591 59.405 135.511 59.405ZM172.229 54.73H178.114V80.47H183.944V85.585H178.114V94H172.009V85.585H153.034V79.48L172.229 54.73ZM171.844 62.87L158.259 80.47H172.009V62.87H171.844Z"
								fill="url(#paint17_linear_202_30204)"
							/>
							<defs>
								<linearGradient
									id="paint0_linear_202_30204"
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
									id="paint1_linear_202_30204"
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
									id="paint2_linear_202_30204"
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
									id="paint3_linear_202_30204"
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
									id="paint4_linear_202_30204"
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
									id="paint5_linear_202_30204"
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
									id="paint6_linear_202_30204"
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
									id="paint7_linear_202_30204"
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
									id="paint8_linear_202_30204"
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
									id="paint9_linear_202_30204"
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
									id="paint10_linear_202_30204"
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
									id="paint11_linear_202_30204"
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
									id="paint12_linear_202_30204"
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
									id="paint13_linear_202_30204"
									x1="104.396"
									y1="15.3378"
									x2="108.75"
									y2="24.6741"
									gradientUnits="userSpaceOnUse"
								>
									<stop stopColor="#D6CEFF" />
									<stop offset="0.255208" stopColor="#BEB1FF" />
									<stop offset="1" stopColor="white" />
								</linearGradient>
								<linearGradient
									id="paint14_linear_202_30204"
									x1="99.0234"
									y1="26.1278"
									x2="107.485"
									y2="44.2742"
									gradientUnits="userSpaceOnUse"
								>
									<stop stopColor="#D6CEFF" />
									<stop offset="0.255208" stopColor="#BEB1FF" />
									<stop offset="1" stopColor="white" />
								</linearGradient>
								<linearGradient
									id="paint15_linear_202_30204"
									x1="88.3138"
									y1="29.4087"
									x2="105.1"
									y2="65.4067"
									gradientUnits="userSpaceOnUse"
								>
									<stop stopColor="#A998FF" />
									<stop offset="1" stopColor="#F6F5FD" stopOpacity="0.01" />
								</linearGradient>
								<linearGradient
									id="paint16_linear_202_30204"
									x1="146.916"
									y1="11.4688"
									x2="-15.892"
									y2="52.7368"
									gradientUnits="userSpaceOnUse"
								>
									<stop stopColor="#B3A5FC" />
									<stop offset="1" stopColor="#FBFAFF" />
								</linearGradient>
								<linearGradient
									id="paint17_linear_202_30204"
									x1="163.695"
									y1="77.9506"
									x2="157.612"
									y2="41.7718"
									gradientUnits="userSpaceOnUse"
								>
									<stop stopColor="#DAD4FA" />
									<stop offset="1" stopColor="#F6F4FF" />
								</linearGradient>
							</defs>
						</svg>
						<p className={modules.message}>未找到您访问的内容(不存在、或已移除)！</p>
					</div>
					<div className={modules.btn_group}>
						<Button
							className={modules.ant_btn}
							type="primary"
							shape="round"
							onClick={() =>
								navigate(`${ADMIN_BASE_PATH}${routes[0]?.path || '/login'}`, { state: { toHome: true } })
							}
						>
							返回首页
						</Button>
						<Button
							className={modules.ant_btn}
							shape="round"
							ghost
							type="primary"
							// style={{ borderColor: '#1890ff', color: '#1890ff' }}
							onClick={() => navigate(-1)}
						>
							返回上一页
						</Button>
					</div>
				</div>
			)}
		</Spin>
	)
}
