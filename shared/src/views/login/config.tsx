// import { REG_EXP } from '@/const'
import { JSEncrypt } from 'jsencrypt'
import { ChangeEvent } from 'react'

interface CodeObject {
	forgotPassword: boolean
	forgotPasswordBtnLoading: boolean
	passwordStrength: number
	uuid: string
	imageVerify: string
	verifyLoading: boolean
	phoneCodeVerifyLoading: boolean
	phoneCodeVerifyDisabled: boolean
	phoneCodeVerifyCountdown: string
	loginBtnLoading: boolean
	forgetCodeVerifyDisabled: boolean
	bindCodeVerifyDisabled: boolean
	doubleCodeVerifyDisabled: boolean
}

type ISendType = "login" | "forget" | "bind" | "double"

export const customRegExp = (e: ChangeEvent<HTMLInputElement>, regexp: RegExp) => {
	e.target.value = e.target.value?.replace(regexp, '')
	return e
}

// 密码强度
const PasswordStrength = ({ strength }: { strength: number }) => {
	const weak = strength ? ' is-through' : ''
	const isCenter = [2, 3].includes(strength) ? ' is-through' : ''
	const center = `item item-2${strength === 2 ? ' active' : ''}${isCenter}`
	const strong = `item item-3${strength === 3 ? ' active is-through' : ''}`
	return strength ? (
		<>
			{
				strength === 1 ?
					<div style={{ color: '#ff4d4f', position: 'relative' }}>
						<div style={{ position: 'absolute', top: '-50px' }}>
							当前密码强度较弱，请输入8-16位英文大小写字母、数字及标点符号。
						</div>
					</div> : ''
			}

			<div className="password-strength">
				<div className={`item item-1${strength === 1 ? ' active' : ''}${weak}`}>低</div>
				<div className={center}>中</div>
				<div className={strong}>高</div>
			</div>
		</>
	) : (
		<></>
	)
}

//  正则组合
const regexp = {
	// phoneCode: REG_EXP[1]
    phoneCode: /^1[3-9]\d{9}$/
}

const passwordExp = /[^\da-zA-Z!$#=%&{}()''""*,-._:;[\]<>?@~]/g

const newPasswordExp = /[^-a-zA-Z0-9,.;:'"=<>?!_~@#$&*%]/g

// 计算是否到登录密码的时间
export const isWithinThreeDaysBefore = (inputTimestamp: number, days = 30) => {
    // 计算目标时间（传入时间 + X 天）
    const targetTime = inputTimestamp + days * 24 * 60 * 60 * 1000;
    
    // 计算目标时间的前3天起始点
    const threeDaysBefore = targetTime - 3 * 24 * 60 * 60 * 1000;
    
    // 获取当前时间
    const currentTime = Date.now();
    
    // 检查当前时间是否在区间内 [threeDaysBefore, targetTime]
    return currentTime >= threeDaysBefore && currentTime <= targetTime;
}

const characterLevel = (e: string) => {
	return [
		e?.match(/\d/g),
		e?.match(/[a-z]/g),
		e?.match(/[A-Z]/g),
		e?.match(/[,.;:'"=<>?!_~@#$&*%]/g)
	].filter(Boolean).length
}

// 密码强度校验
const passwordStrengthValidator = (e: string, setState: (e: object) => void) => {
	// const character = [
	// 	e?.match(/\d/g),
	// 	e?.match(/[a-z]/g),
	// 	e?.match(/[A-Z]/g),
	// 	e?.match(/[!#%&()*+,-./:;<>?@[\]^_`|~\u005c]/g)
	// ].filter(Boolean).length
	const character = characterLevel(e)
	const n = e?.length
	if (character < 3) {
		setState({ passwordStrength: '' })
		throw new Error('密码需包含大写字母、小写字母、标点符号、数字中至少3种')
	} {
		if ((character > 2 && n >= 8) || (character === 2 && n > 12)) {
			setState({ passwordStrength: 3 })
		} else if (n > 12 || (character === 2 && n >= 8)) {
			setState({ passwordStrength: 2 })
		} else if (e) {
			if (n < 8) {
				setState({ passwordStrength: '' })
				throw new Error('请输入8-16位英文大小写字母、数字及标点符号。')
			} else {
				setState({ passwordStrength: 1 })
			}
			// setState({ passwordStrength: 1 })
			// // throw new Error('当前密码强度较弱，请输入数字、大小写字母或半角字符，两种类型或以上组合的8～16位新密码')
			// throw new Error('当前密码强度较弱，请输入8-16位英文大小写字母、数字及标点符号。')
		} else {
			setState({ passwordStrength: '' })
			throw new Error('请输入8-16位英文大小写字母、数字及标点符号。')
		}
	}
}

// 密码加密
const /* 公钥 */ publicKey = `MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQCa2OvmC0NrjT3lSctow1A2zGeo/+LFIgEhQ/TLsmUT5RwJO9r9KzAWkK+Y/YSicVtWbMtJiDiKi0/eA25w7eU/txNnRQCWAnnB8bTVR7rIt15NbqkCzVo39Qh7AiHPvo7acCMWh+t2AuE7f0sqxSs308R/0OtSSziiaGUn2cZNiwIDAQAB`
const setEncrypt = (e: string) => {
	const jsencrypt = new JSEncrypt()
	jsencrypt.setPublicKey(publicKey)
	return jsencrypt.encrypt(e)
}

const tagColor: { [key: string]: { color: string; text: string } } = {
	dev: {
		color: '#6d55ff',
		text: '开发'
	},
	qa: {
		color: '#2fae97',
		text: '测试'
	},
	uat: {
		color: '#e67a16',
		text: '预生产'
	}
}

const guid = () => {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        var r = Math.random() * 16 | 0,
            v = c == 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}

const logo = (
	<svg width="200" height="39" viewBox="0 0 149 26" fill="none">
		<g fill="url(#paint0_linear_269_173863)">
			<path
				fillRule="evenodd"
				clipRule="evenodd"
				d="M24.5391 8.60343C22.9053 4.4377 18.1519 1.41406 12.5774 1.41406C5.64013 1.41406 0 6.06455 0 11.7832C0 15.3409 2.20843 18.4878 5.5334 20.3529L11.0504 8.59521H24.5391V8.60343Z"
			></path>
			<path
				fillRule="evenodd"
				clipRule="evenodd"
				d="M12.5774 22.1443C19.5064 22.1443 25.1466 17.4938 25.1466 11.7834C25.1466 11.3315 25.1137 10.896 25.0481 10.4688H10.8451L10.6891 10.8467C14.8679 11.808 12.7087 15.3657 9.64648 21.8567C10.5824 22.0457 11.5594 22.1443 12.5774 22.1443Z"
			></path>
			<path
				fillRule="evenodd"
				clipRule="evenodd"
				d="M51.4918 5.58789H39.4316C36.2216 5.81795 34.0789 7.06685 32.6421 9.16203C31.3532 10.9696 30.5651 13.0648 30.4912 15.4394C30.4583 18.841 32.207 20.739 35.729 21.1498H44.6038C46.6234 21.1334 47.937 20.0981 48.5773 18.0522L50.0962 11.9638H41.3938C41.1721 12.6376 40.9505 13.3195 40.7206 13.9933H44.7844C44.3904 15.2833 43.9881 16.5815 43.6022 17.8797C43.4052 18.7588 42.9536 19.2436 42.1162 19.1532H38.2659C36.9112 19.0792 36.0738 18.348 35.7208 16.9512C35.6223 16.5568 35.6141 16.261 35.6387 15.8584C35.7454 13.9686 36.2955 12.2761 37.0262 10.6246C37.9539 8.87446 39.2839 7.90492 41.0243 7.68308H50.8186L51.4918 5.58789Z"
			></path>
			<path
				fillRule="evenodd"
				clipRule="evenodd"
				d="M50.0469 21.1907L54.2257 5.57129L66.5404 5.61237C70.5303 5.7767 71.0804 7.91297 70.5714 10.0985C70.0213 12.3827 67.7308 13.9356 65.5798 13.9027L69.463 21.1989H65.9903C64.4222 21.2729 63.3139 20.5745 62.5914 19.2352L58.7164 12.013H61.2697C62.5914 12.0376 63.552 11.9637 64.3155 11.5446C65.6209 10.8051 66.1381 9.44944 65.7604 8.41417C65.588 7.97048 65.2268 7.63361 64.6603 7.51858H58.8149L55.1041 21.2482L50.0469 21.1907Z"
			></path>
			<path
				fillRule="evenodd"
				clipRule="evenodd"
				d="M89.4946 5.61328H79.1913C73.3295 5.84334 71.9174 10.1487 71.5726 12.7616C71.2278 15.3744 71.1867 20.3207 76.1454 21.1916H86.0875L86.5472 19.2197H79.4129C77.1799 18.7678 76.1783 16.9684 76.4328 13.8297H86.8346L87.4832 12.0385H76.7119C76.9828 9.78722 78.0419 8.03712 80.7101 7.40446H88.9199L89.4946 5.61328Z"
			></path>
			<path
				fillRule="evenodd"
				clipRule="evenodd"
				d="M106.99 5.61328H96.6952C90.8334 5.84334 89.4213 10.1487 89.0683 12.7616C88.7235 15.3744 88.6824 20.3207 93.6329 21.1916H103.583L104.051 19.2197H96.9168C94.6756 18.7678 93.6822 16.9684 93.9367 13.8297H104.338L104.987 12.0385H94.2076C94.4703 9.78722 95.5458 8.03712 98.1976 7.40446H106.407L106.99 5.61328Z"
			></path>
			<path
				fillRule="evenodd"
				clipRule="evenodd"
				d="M115.438 7.51105C115.397 6.78801 115.364 6.06496 115.323 5.34192C115.684 4.24092 116.3 3.32889 116.957 3.13992C117.819 3.22208 118.311 3.83831 118.902 4.97218C119.132 6.17177 118.681 8.7846 119.247 8.41486C122.342 6.34432 125.355 2.0307 126.578 0.255955C126.661 0.132709 126.808 0.0998429 126.907 0.042328C128.171 -0.105568 129.674 0.140925 129.616 0.674992C129.526 1.4802 127.966 3.14813 126.636 4.49563C125.996 5.53911 126.053 6.17177 127.12 6.21286C127.826 6.12248 128.926 5.66236 129.353 6.22929C129.944 7.01807 128.754 8.6367 129.017 9.12968C129.337 9.72127 131.003 9.21185 132.005 9.31045C132.572 9.49121 132.489 9.99241 131.225 11.2824C129.912 12.3998 127.506 14.0267 127.284 14.7168C127.055 15.407 129.534 14.8237 129.944 15.7932C130.158 16.2944 129.723 17.0257 129.247 17.9788C129.197 18.0774 129.238 18.4471 129.288 18.5539C129.485 18.9072 129.854 18.899 129.961 19.3591C130.059 20.2301 129.6 20.7477 128.992 20.8052C128.302 20.8463 127.818 20.797 127.128 20.8381C126.8 20.9449 126.447 21.0517 126.094 21.1585C125.626 21.3311 125.199 21.2489 124.805 20.8874C124.6 20.2711 124.649 19.6138 124.789 19.0058C125.175 17.9048 126.529 17.5515 127.219 17.1982C127.506 17.0421 127.949 16.8613 127.506 16.5984C126.726 16.1136 124.469 17.2311 123.196 18.899C122.81 19.4002 122.515 19.6878 122.318 19.6549C121.382 19.3838 120.955 17.872 121.554 16.9024C122.252 16.3848 122.95 15.8014 123.845 15.5303C124.772 15.2427 125.487 14.7086 126.365 14.0267C127.26 13.3529 128.171 12.6956 128.253 11.3892C128.261 11.2167 127.966 11.1263 127.761 11.266C126.817 11.8986 124.099 14.2156 122.26 14.191C122.761 13.5337 124.074 12.8682 124.099 12.3094C121.866 12.5231 119.526 13.6323 116.743 16.4587C116.365 17.8144 116.981 19.5235 116.85 20.7641C116.792 21.3721 116.546 22.0295 116.251 22.2513C114.904 22.2677 113.804 22.0295 113.147 21.2982C112.827 20.9449 113.057 19.8275 112.515 19.8768C112.261 19.8028 111.883 19.7617 111.546 19.9671C111.218 20.1561 110.848 20.3204 110.454 20.419C109.732 20.3287 108.188 19.0633 109.018 17.9541C109.584 17.3379 109.937 16.8449 110.578 16.1876C111.259 15.4974 111.99 14.9387 112.49 14.3225C113.065 13.6323 113.426 13.0325 113.377 12.6134C113.32 12.2766 113.049 11.8575 112.548 11.6521C112.039 11.4549 111.949 11.5289 111.809 10.7894C111.678 10.0417 112.392 9.34331 113.164 9.2365C114.592 9.02287 115.553 8.54632 115.438 7.51105ZM120.659 11.9315C123.475 10.7483 123.738 10.8716 124.748 10.6415C127.465 10.0417 127.843 8.6367 127.859 7.72468C127.876 6.9852 125.848 7.73289 124.854 7.56035C124.386 7.46997 124.559 6.5333 123.368 6.78801C122.818 6.91125 120.364 9.45834 120.372 9.52407C120.421 9.8363 120.536 11.9808 120.659 11.9315ZM140.691 7.12488C140.313 7.79041 139.919 8.49702 139.345 9.01465C139.221 9.12968 139.016 8.5381 138.959 8.686C138.836 9.06395 138.852 9.8856 138.359 10.165C137.662 10.584 136.381 10.9373 135.667 11.6686C135.47 11.8822 135.79 12.482 136.069 12.5559C136.562 12.6874 137.358 12.0547 137.719 12.408C138.064 12.7449 137.842 13.3447 137.826 13.8295C137.793 14.3471 137.317 14.7168 137.112 15.177C136.964 15.5385 137.029 15.9493 136.906 16.3191C136.808 16.6148 136.529 16.8531 136.414 17.1407C134.567 21.6597 126.972 25.1681 126.061 25.924C125.577 26.3266 132.941 25.0942 136.397 23.0483C136.66 22.8922 136.258 22.2184 136.414 21.9555C136.98 21.0271 137.719 20.189 138.524 19.4659C139.205 18.8497 139.377 18.0691 139.985 17.5844C140.338 17.3132 140.946 17.4611 141.446 17.3625C142.842 17.0421 144.5 16.089 145.954 14.7004C146.766 13.9116 148.228 13.1886 148.425 12.3259C148.786 10.7565 149.106 9.0393 148.967 7.33851C148.934 6.87839 147.579 5.92528 146.816 6.24572C146.118 6.5333 145.026 6.96055 144.64 6.52508C144.427 6.27037 144.632 5.84312 144.476 5.54733C144.361 5.31727 144.139 5.07899 143.885 5.05434C143.228 5.01326 142.661 5.14472 142.07 5.4323C141.57 5.67879 141.077 6.12248 140.74 6.57438C140.65 6.73049 140.798 6.96877 140.691 7.12488ZM143.195 9.82808C144.394 8.27518 146.216 6.59081 147.029 7.9383C147.661 8.97357 147.3 10.5758 146.553 11.5042C145.256 13.0818 143.45 14.7004 141.414 14.8154C141.151 14.8237 142.111 11.2331 143.195 9.82808Z"
			></path>
		</g>
		<defs>
			<linearGradient
				id="paint0_linear_269_173863"
				x1="18.5112"
				y1="16.5409"
				x2="53.3536"
				y2="184.925"
				gradientUnits="userSpaceOnUse"
			>
				<stop stopColor="#6C5ACB" />
				<stop offset="1" stopColor="#0C2FAB" />
			</linearGradient>
		</defs>
	</svg>
)

export const privacyPolicy = `
<section data-role="outer"
		 class="article135"
		 label="edit by 135editor">
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">本政策仅适用于格力电子商务有限公司的格力营销一体化平台提供的服务或产品，包括您访问格力营销一体化平台提供的服务。</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">版本更新日期：</span>
			<span style="font-family:PingFang SC;">2023</span>
		</span>
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">年</span>
		</span>
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">11</span>
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">月</span>
		</span>
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">6</span>
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">日</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">版本生效日期：</span>
			<span style="font-family:PingFang SC;">2023</span>
		</span>
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">年</span>
		</span>
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">11</span>
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">月</span>
		</span>
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">6</span>
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">日</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">格力电子商务有限公司（以下简称</span>
			<span style="font-family:PingFang SC;">“我们 ”）非常重视用户的隐私和个人信息保护。您在使用我们的产品与/或服务时，我们会在征得您同意后收集和使用您的相关信息。我们希望通过《格力营销一体化平台隐私政策》（以下简称“本隐私政策”）向您说明在您使用我们的产品与/或服务时，我们如何收集、使用、保存、共享和转让这些信息，以及我们为您提供的访问、更新、删除和保护这些信息的方式。</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">本隐私政策将帮助您了解以下内容：</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">一、我们如何收集和使用您的个人信息</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">二、我们如何使用</span>
			<span style="font-family:PingFang SC;">Cookies 和同类技术</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">三、我们如何共享、转让、公开披露您的个人信息</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">四、我们如何保护和保存您的个人信息</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">五、我们如何处理未成年人与儿童个人信息的个人信息</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">六、您的权利</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">七、您的个人信息如何存储及超出存储期限处理办法</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">八、本政策如何更新</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">九、如何联系我们</span>
		</span>
	</p>
	<p style=";text-align:left;"
	   align="left">
		<br>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">格力深知个人信息对您的重要性，并会尽全力保护您的个人信息安全可靠。我们致力于维持您对我们的信任，恪守以下原则，保护您的个人信息：权责一致原则、目的明确原则、选择同意原则、最少够用原则、确保安全原则、主体参与原则、公开透明原则。同时，格力承诺，我们将按业界成熟的安全标准，采取相应的安全措施来保护您的个人信息。</span>
		</span>
	</p>
	<p style=";text-align:left;"
	   align="left">
		<br>
	</p>
	<p style="margin-top:7px;margin-bottom:7px;margin-top:auto;margin-bottom:auto;text-indent:15px;text-align:left;"
	   align="left">
		<strong>
			<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
				<span style="font-family:PingFang SC;">
					<strong>本隐私政策与您所使用的营销一体化平台服务以及该服务所包括的各种业务功能（以下统称</strong>
				</span>
				<span style="font-family:PingFang SC;">
					<strong>“我们的产品与/或服务”）息息相关，希望您在使用我们的产品与/或服务前仔细阅读并确认您已经充分理解本隐私政策所写明的内容，并让您可以按照本隐私政策的指引做出您认为适当的选择。本隐私政策中涉及的相关术语，我们尽量简明扼要的表述，并提供进一步说明的链接，以便您更好地理解。您开始使用或在我们更新本隐私政策后（我们会及时提示您更新的情况）继续使用我们的产品与/或服务，即意味着您同意本隐私政策（含更新版本）内容，并且同意我们按照本隐私政策收集、使用、保存和共享您的相关信息。如您不同意本隐私政策的内容，请停止使用我们的产品与/或服务，并可以联系我们删除您的相关信息。</strong>
				</span>
			</span>
		</strong>
	</p>
	<p style=";text-align:left;"
	   align="left">
		<br>
	</p>
	<p style="margin-top:7px;margin-bottom:7px;margin-top:auto;margin-bottom:auto;text-align:left;"
	   align="left">
		<strong>
			<span style=";color:rgb(67,67,67);font-size:14px;font-family:'PingFang SC';">
				<span style="font-family:PingFang SC;">
					<strong>一、</strong>
				</span>
				<strong> </strong>
				<span style="font-family:PingFang SC;">
					<strong>我们如何收集和使用您的个人信息</strong>
				</span>
			</span>
		</strong>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">个人信息是指以电子或者其他方式记录的能够单独或者与其他信息结合识别特定自然人身份或者反映特定自然人活动情况的各种信息。个人敏感信息是指一旦泄露、非法提供或滥用可能危害人身和财产安全，极易导致个人名誉、身心健康受到损害或歧视性待遇的个人信息。</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">本隐私政策中涉及的个人信息包括：基本信息（包括个人姓名、生日、性别、住址、个人电话号码、电子邮箱）；个人身份信息（包括身份证、军官证、护照、驾驶证等）；网络身份标识信息（包括个人信息主体账号、</span>
			<span style="font-family:PingFang SC;">IP地址等）；个人财产信息（包括交易和消费记录、余额、优惠券等虚拟财产信息）；通讯录；个人上网记录（包括浏览记录、软件使用记录、点击记录）；个人常用设备信息（包括硬件型号、设备MAC地址、操作系统类型、软件列表唯一设备识别码（如IMEI/androidID/IDFA/OPENUDID/GUID、SIM卡IMSI信息等在内的描述个人常用设备基本情况的信息））；</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">我们仅会出于以下目的，在征得您同意后收集和使用您的个人信息：</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">（一）您须授权我们收集和使用您个人信息的情形</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">我们的产品与</span>
			<span style="font-family:PingFang SC;">/或服务包括一些核心功能，这些功能包含了实现网上购物所必须的功能及保障交易安全所必须的功能。我们可能会收集和使用下列与您有关的信息才能实现上述这些功能。如果您不提供相关信息，您将无法享受我们提供的产品与/或服务。这些功能包括：</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">1、实现网上购物所必须的功能</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">（1）用户注册</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">为了保证您可以正常使用营销一体化平台进行采购、销售业务，以及管理您的数据，注册账号时需要您提供公司基本信息（含企业基本信息及对公账号信息）、账号、密码、姓名、手机号、收货地址、开票信息，以保证账号注册成功后可正常履行业务，如果您拒绝提供，将无法完成账号注册。</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">（2）商品信息展示和搜索</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">为了让您快速地找到您所需要的商品，我们可能会收集您使用我们的产品与</span>
			<span style="font-family:PingFang SC;">/或服务的设备信息（包括设备名称、设备型号、设备识别码、操作系统和应用程序版本、语言设置、分辨率、服务提供商网络ID（PLMN））来为您提供商品信息展示的最优方式。我们也会为了不断改进和优化上述的功能来使用您的上述信息。</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">您也可以通过搜索来精准地找到您所需要的商品或服务。我们会保留您的搜索内容以方便您重复输入或为您展示与您搜索内容相关联的商品或服务。</span>
		</span>
	</p>
	<p style="margin-top:7px;margin-bottom:7px;margin-top:auto;margin-bottom:auto;text-indent:15px;text-align:left;"
	   align="left">
		<strong>
			<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
				<span style="font-family:PingFang SC;">
					<strong>请您注意，单独的设备信息、搜索关键词信息无法识别您的身份，不属于您的个人信息，我们有权以任何的目的对其进行使用；只有当您的设备信息、浏览器类型或搜索关键词信息与您的其他信息相互结合使用并可以识别您的身份时，在结合使用期间，我们会将您的设备信息、搜索关键词信息作为您的个人信息，按照本隐私政策对其进行处理与保护。</strong>
				</span>
			</span>
		</strong>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">为了将您感兴趣的商品或服务信息展示给您，或在您搜索时向您展示您可能希望找到的商品或服务，我们可能会收集您的订单信息、浏览信息、您的兴趣爱好（您可以在账户信息中填写）进行数据分析以形成用户画像。未经您的明确同意，我们不会将您的相关个人信息提供给第三方。</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">（3）下单</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">采购商品：您可以在营销一体化平台向上游采购。为履行下单后向您寄送商品及提供售后服务的义务，我们需要您提供收货地址、收货人姓名、手机号码、身份证号码，并会将上述信息及系统生成的订单号共享给您的上游供应商。若您不提供这类信息，我们将无法提供采购及售后服务。</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">销售商品：您可以在营销一体化平台向下游销售商品，为了让业务正常履行，系统需要将您的收款账号信息、授权仓库名称、授权仓库地址提供给您的客户，让用户可以正常下单。</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">（4）支付功能</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">在您下单后，您可以选择与格力合作的第三方支付机构（包括微信支付及银联、网联等支付通道，以下统称</span>
			<span style="font-family:PingFang SC;">“支付机构”）所提供的支付服务。支付功能本身并不收集您的个人信息，但我们需要将您的订单号及交易金额信息与这些支付机构共享以实现其确认您的支付指令并完成支付。</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">（5）交付产品与/或服务功能</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">在您下单并选择线下付款或在线完成支付后，格力、格力的关联方、供应商、与格力合作的商家或第三方配送公司（以下简称</span>
			<span style="font-family:PingFang SC;">“配送公司”），将为您完成订单的交付。您知晓并同意格力、格力的关联方、供应商、与格力合作的商家或第三方配送公司会在上述环节内使用您的订单信息以保证您的订单的商品能够安全送达。</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">（6）在您使用服务过程中收集的信息</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">为了提供并优化您需要的服务，我们会在搜集个人信息前在征得您的同意，且所收集的信息不会超出必要信息范围，收集您使用服务的相关信息包括：</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">6.1我们会在根据您在软件安装及使用汇总授予的具体权限，接收并记录您所使用的智能设备相关信息，包括设备型号、操作系统版本、设备设置、设备唯一标识字符等软硬件特征信息，您对软硬件的使用记录、软硬件故障信息数据，包括但不限于您的IP地址、访问日期和时间、语言、软硬件特征信息、地理位置；如您下载或使用格力或其关联公司客户端软件，格力可能会读取与您位置和移动设备相关的信息，包括但不限于设备型号、操作系统、设备识别码、分辨率、电信运营商。</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">6.2除上述信息外，我们还可能为了提供服务及改进服务质量、服务个性化等合理需要而收集您的其他信息，包括但不限于您与我们的客户服务团队联系时您提供的相关信息，您参与问卷调查活动时向我们提供的问卷答复信息，以及您与格力的关联方、合作伙伴之间互动时我们收集的相关信息。与此同时，为提高您使用格力平台服务时的安全性，预防钓鱼网站欺诈和木马病毒，我们可能会通过了解或记录一些您的网络使用习惯、您常用的软件信息等手段来判断您账户的风险，并可能会记录一些我们认为有风险的URL。</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">以下为相关应用场景</span>
			<span style="font-family:PingFang SC;">/业务功能及影响：</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">下单：用于生成订单时，显示订单中的物流信息并同步物流配送；</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">库存：根据用户定位判断该地区商品储货情况。</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">涉及的各项业务功能实际收集的个人信息类型与隐私政策所描述内容一致，且不会超出隐私政策所述范围。</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">6.3针对设备使用过程中的信息收集，包括但不限于与您设备的硬件、性能、状态等相关的信息，包括设备名称、设备ID（DID）、固件版本号、设备安装位置（如客厅）、设备时区、存储卡信息（存储状态、剩余容量、存储开关、录制模式）、屏幕信息（如清晰度、您设置的缩放比例）。</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">6.3.1设备设置信息：我们可能会收集与设备设置相关的信息，包括人数信息、人员位置信息、以及其他各项您已经同意并授权的身体数据指标信息等。为了更好的提供智能家居服务，在设备使用过程中，会根据您的操作习惯在取得您授权的前提下进行设备自动控制。</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">6.3.2网络信息：我们可能会在您的设备连接到网络时收集网络相关信息，包括设备当前连接Wi-Fi的模式（局域网模式、远程模式）、设备分配的IP地址、Wi-Fi信号强度、接收的Wi-Fi信号强弱指标（即设备RSSI）、MAC地址，以及您主动提供的Wi-Fi名称（SSID）、Wi-Fi密码，NAS网络存储。您的此类信息会加密存放在安全的服务器上，且仅会在您授权同意的范围内使用。</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">6.3.3录像信息：设备会根据触发事件录制视频，包括区域有变动、有人移动智能场景触发。因此我们可能会收集与录像有关的信息，包括录像日期、录像时间、触发事件、录像视频时长。</span>
		</span>
	</p>
	<p style=";text-align:left;"
	   align="left">
		<br>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">（二）您可自主选择提供个人信息的情形</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">为使您购物更便捷或更有乐趣，从而提升您在营销一体化平台的使用体验，我们的以下扩展功能中可能会收集和使用您的个人信息。这些扩展功能包括：</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">（1）基于摄像头（相机）的扩展功能</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">当您使用营销一体化平台拍摄照片或视频时，您需要选择开启该权限。如果您拒绝提供该权限，将无法完成相关操作。</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">（2）基于图片下载的扩展功能</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">当您使用营销一体化平台上传</span>
			<span style="font-family:PingFang SC;">/下载图片时，您可以选择开启该权限，读取、修改或删除您的存储卡中的内容，用于保存、下载图片等操作。如果您拒绝提供该权限，将无法完成相关操作。</span>
		</span>
	</p>
	<p style=";text-align:left;"
	   align="left">
		<br>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">（三）您应充分知晓，以下情形中，我们收集、使用个人信息无需征得您的授权同意：</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">1、与国家安全、国防安全有关的；</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">2、与公共安全、公共卫生、重大公共利益有关的；</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">3、与犯罪侦查、起诉、审判和判决执行等有关的；</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">4、出于维护个人信息主体或其他个人的生命、财产等重大合法权益但又很难得到本人同意的；</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">5、所涉及的个人信息是个人信息主体或监护人自行向社会公众公开的；</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">6、从合法公开披露的信息中收集的您的个人信息的，如合法的新闻报道、政府信息公开等渠道；</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">7、根据您的要求签订和履行合同所必需的；</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">8、用于维护所提供的产品与/或服务的安全稳定运行所必需的，例如发现、处置产品与/或服务的故障；</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">9、为合法的新闻报道所必需的；</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">10、学术研究机构基于公共利益开展统计或学术研究所必要，且对外提供学术研究或描述的结果时，对结果中所包含的个人信息进行去标识化处理的；</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">11、法律法规规定的其他情形。</span>
		</span>
	</p>
	<p style=";text-align:left;"
	   align="left">
		<br>
	</p>
	<p style="margin-top:7px;margin-bottom:7px;margin-top:auto;margin-bottom:auto;text-align:left;"
	   align="left">
		<strong>
			<span style=";color:rgb(67,67,67);font-size:14px;font-family:'PingFang SC';">
				<span style="font-family:PingFang SC;">
					<strong>二、</strong>
				</span>
				<strong> </strong>
				<span style="font-family:PingFang SC;">
					<strong>我们如何使用</strong>
				</span>
				<span style="font-family:PingFang SC;">
					<strong>Cookies和同类技术</strong>
				</span>
			</span>
		</strong>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">1、为实现您联机体验的个性化需求，使您获得更轻松的访问体验。我们会在您的计算机或移动设备上发送一个或多个名为Cookies的小数据文件，指定给您的Cookies 是唯一的，它只能被将Cookies发布给您的域中的Web服务器读取。我们向您发送Cookies是为了简化您重复登录的步骤、存储您的购物偏好或您购物车中的商品数据，进而为您提供购物的偏好设置、帮助判断您的登录状态以及账户或数据安全。</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">2、我们不会将 Cookies 用于本隐私政策所述目的之外的任何用途。您可根据自己的偏好管理或删除 Cookies。您可以清除计算机上保存的所有 Cookies，大部分网络浏览器会自动接受Cookies，但您通常可根据自己的需要来修改浏览器的设置以拒绝 Cookies；另外，您也可以清除软件内保存的所有Cookies。但如果您这么做，您可能需要在每一次访问格力营销一体化平台网站时亲自更改用户设置，而且您之前所记录的相应信息也均会被删除，并且可能会对您所使用服务的安全性有一定影响。</span>
		</span>
	</p>
	<p style=";text-align:left;"
	   align="left">
		<br>
	</p>
	<p style="margin-top:7px;margin-bottom:7px;margin-top:auto;margin-bottom:auto;text-align:left;"
	   align="left">
		<strong>
			<span style=";color:rgb(67,67,67);font-size:14px;font-family:'PingFang SC';">
				<span style="font-family:PingFang SC;">
					<strong>三、</strong>
				</span>
				<strong> </strong>
				<span style="font-family:PingFang SC;">
					<strong>我们如何共享、转让、公开披露您的个人信息</strong>
				</span>
			</span>
		</strong>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">（一）共享</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">我们不会与格力以外的任何公司、组织和个人分享您的个人信息，但以下情况除外：</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">1、在获取明确同意的情况下共享：获得您的明确同意后，我们会与其他方共享您的个人信息。</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">2、我们可能会根据法律法规规定，或按政府主管部门的强制性要求，对外共享您的个人信息。</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">3、与我们的关联公司共享：您的个人信息可能会与格力的关联公司共享。我们只会共享必要的个人信息，且受本隐私政策中所声明目的的约束。附属公司如要改变个人信息的处理目的，将再次征求您的授权同意。</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">4、与授权合作伙伴共享：仅为实现本政策中声明的目的，我们的某些服务将由授权合作伙伴提供。我们可能会与合作伙伴共享您的某些个人信息，以提供更好的客户服务和用户体验。例如，在您上网购买我们的产品时，我们必须与物流服务提供商共享您的个人信息才能安排送货，或者安排合作伙伴提供服务。我们仅会出于合法、正当、必要、特定、明确的目的共享您的个人信息，并且只会共享提供服务所必要的个人信息。我们的合作伙伴无权将共享的个人信息用于任何其他用途。对我们与之共享个人信息的公司、组织和个人，我们会与其签署严格的保密协定，要求他们按照我们的说明、本隐私政策以及其他任何相关的保密和安全措施来处理个人信息。</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';word-break: break-all;">
			<span style="font-family:PingFang SC;">a)我们会集成高德地图定位SDK，用于实现定位的功能。该SDK主体为：高德软件有限公司；收集的个人信息包含：位置信息（经纬度、精确位置、粗略位置）【通过IP地址、GNSS信息、WiFi状态、WiFi参数、WiFi列表、基站信息、信号强度的信息、蓝牙信息、传感器信息（矢量、加速度、压力）、设备信号强度信息获取】、设备标识信息（IMEI、IDFA、IDFV、AndroidID、MEID、MAC地址、OAID、IMSI、硬件序列号）、当前应用信息（应用名、应用版本号）、设备参数及系统信息（系统属性、设备型号、操作系统）。了解此情形中目前涉及的公司、组织和个人，请点击此处。 【<a href="https://lbs.amap.com/pages/privacy/" target="_blank">
			https://lbs.amap.com/pages/privacy/
			</a>】</span>
		</span>
		
	</p>
	<p style=";text-align:left;"
	   align="left">
		<br>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">（二）转让</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">我们不会将您的个人信息转让给任何公司、组织和个人，但以下情况除外：</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">1、在获取明确同意的情况下转让：获得您的明确同意后，我们会向其他方转让您的个人信息。</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">2、我们可能会根据法律法规规定，或按政府主管部门的强制性要求所必须的情况进行提供；</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">3、在涉及合并、收购或破产清算时，如涉及到个人信息转让，我们会在要求新的持有您个人信息的公司、组织继续受此隐私政策的约束，否则我们将要求该公司、组织重新向您征求授权同意。</span>
		</span>
	</p>
	<p style=";text-align:left;"
	   align="left">
		<br>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">（三）公开披露</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">我们仅会在以下情况下，公开披露您的个人信息：</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">1、获得您明确同意后。</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">2、基于法律的披露：在法律、法律程序、诉讼或政府主管部门强制性要求的情况下，我们可能会公开披露您的个人信息。</span>
		</span>
	</p>
	<p style=";text-align:left;"
	   align="left">
		<br>
	</p>
	<p style="margin-top:7px;margin-bottom:7px;margin-top:auto;margin-bottom:auto;text-align:left;"
	   align="left">
		<strong>
			<span style=";color:rgb(67,67,67);font-size:14px;font-family:'PingFang SC';">
				<span style="font-family:PingFang SC;">
					<strong>四、</strong>
				</span>
				<strong> </strong>
				<span style="font-family:PingFang SC;">
					<strong>我们如何保护您的个人信息</strong>
				</span>
			</span>
		</strong>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">（一）我们保护您的个人信息的技术与措施</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">为保障您的信息安全，我们努力采取各种合理的安全措施来保护您的信息，以防信息的泄漏、毁损或者丢失，包括但不限于</span>
			<span style="font-family:PingFang SC;">SSL、信息加密存储、数据中心的访问控制。我们对可能接触到您的信息的员工或外包人员也采取了严格管理，包括但不限于与他们签署保密协议，根据岗位的不同采取不同的权限控制，监控他们的操作情况等措施。</span>
		</span>
	</p>
	<p style=";text-align:left;"
	   align="left">
		<br>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">1.数据安全技术措施</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">我们已使用符合业界标准的安全防护措施保护您提供的个人信息，防止数据遭到未经授权访问、公开披露、使用、修改、损坏或丢失。我们会采取一切合理可行的措施，保护您的个人信息。我们会使用加密技术提高用户信息的安全性；我们会使用受信赖的保护机制防止用户信息遭到恶意代码攻击；例如，在您的浏览器与</span>
			<span style="font-family:PingFang SC;">“服务”之间交换数据（如信用卡信息）时受 SSL 加密保护；我们会部署访问控制机制，确保只有授权人员才可访问个人信息；</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">2. 其他安全措施</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">2.1我们会采取一切合理可行的措施，确保未收集无关的个人信息。我们只会在达成本政策所述目的所需的期限内保留您的个人信息，除非需要延长保留期或受到法律的允许。</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">2.2格力营销一体化平台通过建立数据分类分级制度、数据安全管理规范、数据安全开发规范来管理规范个人信息的存储和使用。</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">2.3格力营销一体化平台通过信息接触者保密协议、监控和审计机制来对数据进行全面安全控制。</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">2.4格力营销一体化平台建立数据安全委员会并下设信息保护专职部门、数据安全应急响应组织来推进和保障个人信息安全。</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">2.5加强安全意识。我们还会举办安全和隐私保护培训课程，加强员工对于保护个人信息重要性的认识。</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">2.6我们仅允许有必要知晓这些信息的格力营销一体化平台及格力营销一体化平台关联方的员工、合作伙伴访问个人信息，并为此设置了严格的访问权限控制和监控机制。我们同时要求可能接触到您个人信息的所有人员履行相应的保密义务。如果未能履行这些义务，可能会被追究法律责任或被中止与格力的合作关系。</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">3.互联网并非绝对安全的环境，而且电子邮件、即时通讯、及与其他格力营销一体化平台用户的交流方式并未加密，我们强烈建议您不要通过此类方式发送个人信息。请使用复杂密码，协助我们保证您的账号安全。</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">4.互联网环境并非百分之百安全，我们将尽力确保或担保您发送给我们的任何信息的安全性。</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">5.在不幸发生个人信息安全事件后，我们将按照法律法规的要求，及时向您告知：安全事件的基本情况和可能的影响、我们已采取或将要采取的处置措施、您可自主防范和降低风险的建议、对您的补救措施等。我们将及时将事件相关情况以邮件、信函、电话、推送通知等方式告知您，难以逐一告知个人信息主体时，我们会采取合理、有效的方式发布公告。同时，我们还将按照监管部门要求，主动上报个人信息安全事件的处置情况。</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">6.为应对个人信息泄露、损毁和丢失等可能出现的风险，格力营销一体化平台制定了多项制度，明确安全事件、安全漏洞的分类分级标准及相应的处理流程。我们也为安全事件建立了专门的应急响应团队，按照安全事件处置规范要求，针对不同安全事件启动安全预案，进行止损、分析、定位、制定补救措施、联合相关部门进行溯源和打击。</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">7.如果您对我们的个人信息保护有任何疑问，可通过本隐私政策最下方约定的联系方式联系我们。您发现自己的个人信息泄密，尤其是您的账户及密码发生泄露，请您立即通过本隐私政策最下方【如何联系我们】约定的联系方式联络我们，以便我们采取相应措施。</span>
		</span>
	</p>
	<p style=";text-align:left;"
	   align="left">
		<br>
	</p>
	<p style="margin-top:7px;margin-bottom:7px;margin-top:auto;margin-bottom:auto;text-align:left;"
	   align="left">
		<strong>
			<span style=";color:rgb(67,67,67);font-size:14px;font-family:'PingFang SC';">
				<span style="font-family:PingFang SC;">
					<strong>五、我们如何处理未成年人与儿童的个人信息</strong>
				</span>
			</span>
		</strong>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">1、格力营销一体化平台非常重视对未成年人个人信息的保护。若您是18周岁以下的未成年人，在使用我们的产品与/或服务前，应事先取得您监护人的同意。格力营销一体化平台根据国家相关法律法规的规定保护未成年人的个人信息。</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">2、我们不会主动直接向未成年人收集其个人信息。对于经监护人同意而收集未成年人个人信息的情况，我们只会在受到法律允许、监护人同意或者保护未成年人所必要的情况下使用、共享、转让或披露此信息。</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">3、如果有事实证明未成年人并未取得监护人同意的情况下注册使用了我们的产品与/或服务，我们会与相关监护人协商，并设法尽快删除相关个人信息。</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">4、对于可能涉及的不满14周岁的儿童个人信息，我们进一步采取以下措施予以保障：</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">（1）对于收集到的儿童个人信息，我们除遵守本隐私政策关于用户个人信息的约定外，还会秉持正当必要、知情同意、目的明确、安全保障、依法利用的原则，严格遵循《儿童个人信息网络保护规定》等法律法规的要求进行存储、使用、披露，且不会超过实现收集、使用目的所必须的期限，到期后我们会对儿童个人信息进行删除或匿名化处理。</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">（2）当您作为监护人为被监护的儿童选择使用格力营销一体化平台相关服务时，我们可能需要向您收集被监护的儿童个人信息，用于向您履行相关服务之必要。在具体服务中需要向您收集儿童个人信息的，我们会事先取得您的授权同意，并告知您收集的目的和用途。如果您不提供前述信息，您将无法享受我们提供的相关服务。此外，您在使用晒单、评价及问答功能分享商品相关信息时可能会主动向我们提供儿童个人信息，请您明确知悉并谨慎选择。您作为监护人应当正确履行监护职责，保护儿童个人信息安全。若儿童本人需要注册或使用我们的产品与/或服务，您应正确引导并予以监护。</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			
			<span style="font-family:PingFang SC;">（3）儿童或其监护人有权随时访问和更正儿童个人信息，还可以向我们提出更正和删除的请求。如您对儿童个人信息相关事宜有任何意见、建议或投诉、举报，请联系我们。我们会随时为您提供帮助。</span>
		</span>
	</p>
	<p style=";text-align:left;"
	   align="left">
		<br>
	</p>
	<p style="margin-top:7px;margin-bottom:7px;margin-top:auto;margin-bottom:auto;text-align:left;"
	   align="left">
		<strong>
			<span style=";color:rgb(67,67,67);font-size:14px;font-family:'PingFang SC';">
				<span style="font-family:PingFang SC;">
					<strong>六、您的权利</strong>
				</span>
			</span>
		</strong>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">按照中国相关的法律、法规、标准，以及其他国家、地区的通行做法，我们保障您对自己的个人信息行使以下权利：</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">（一）访问您的个人信息</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">您有权访问您的个人信息，法律法规规定的例外情况除外。如果您想行使数据访问权，可以通过以下方式自行访问：</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">账户信息</span>
			<span style="font-family:PingFang SC;">——如果您希望访问或编辑您的账户中的个人资料信息和支付信息、更改您的密码等，您可以通过访问格力营销一体化平台执行此类操作。如果您无法通过上述链接访问这些个人信息，您可以通过发送电子邮件dshr@cn.gree.com的方式提出访问请求，我们将在15天内回复您的访问请求。</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">对于您在使用我们的产品或服务过程中产生的其他个人信息，只要我们不需要过多投入，我们会向您提供。如果我们需要过多投入，我们会视情况收取一定成本费用向您提供。</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">（二）更正您的个人信息</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">当您发现我们处理的关于您的个人信息有错误时，您有权要求我们做出更正。您可以通过</span>
			<span style="font-family:PingFang SC;">“（一）访问您的个人信息”中罗列的方式提出更正申请。如果您无法通过上述链接更正这些个人信息，您可以随时使用发送电子邮件至格力。我们将在15天内回复您的更正请求。</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">（三）改变您授权同意的范围</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">每个业务功能需要一些基本的个人信息才能得以完成（见本政策</span>
			<span style="font-family:PingFang SC;">“第一部分”）。对于额外收集的个人信息的收集和使用，您可以随时给予或收回您的授权同意。当您收回同意后，我们将不再处理相应的个人信息。但您收回同意的决定，不会影响此前基于您的授权而开展的个人信息处理。</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">（四）响应您的上述请求</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">为保障安全，您可能需要提供书面请求，或以其他方式证明您的身份。我们可能会先要求您验证自己的身份，然后再处理您的请求。我们将在</span>
			<span style="font-family:PingFang SC;">15天内做出答复。如您不满意，还可以联系客服投诉。对于您合理的请求，我们原则上不收取费用，但对多次重复、超出合理限度的请求，我们将视情收取一定成本费用。对于那些无端重复、需要过多技术手段（例如，需要开发新系统或从根本上改变现行惯例）、给他人合法权益带来风险或者非常不切实际（例如，涉及备份磁带上存放的信息）的请求，我们可能会予以拒绝。 在以下情形中，按照法律法规要求，我们将无法响应您的请求：</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">1、与国家安全、国防安全直接相关的。</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">2、与公共安全、公共卫生、重大公共利益直接相关的。</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">3、与犯罪侦查、起诉、审判和判决执行等直接相关的。</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">4、有充分证据表明您存在主观恶意或滥用权利的。</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">5、响应您的请求将导致您或其他个人、组织的合法权益受到严重损害的。</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">6、涉及商业秘密的。</span>
		</span>
	</p>
	<p style=";text-align:left;"
	   align="left">
		<br>
	</p>
	<p style="margin-top:7px;margin-bottom:7px;margin-top:auto;margin-bottom:auto;text-align:left;"
	   align="left">
		<strong>
			<span style=";color:rgb(67,67,67);font-size:14px;font-family:'PingFang SC';">
				<span style="font-family:PingFang SC;">
					<strong>七、您的个人信息如何储存及超出储存期限处理办法</strong>
				</span>
			</span>
		</strong>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">格力营销一体化平台收集的有关您的信息和资料将保存在格力及（或）其关联公司的服务器上，</span>
			<span style="font-family:PingFang SC;">我们在中华人民共和国境内收集和产生的个人信息，将存储在中华人民共和国境内。对于您个人信息的存储期限将依照法律最短期限进行处理。在超出保存期间后，我们会根据适用法律的要求删除您的个人信息，或进行匿名化处理。</span>
		</span>
	</p>
	<p style=";text-align:left;"
	   align="left">
		<br>
	</p>
	<p style="margin-top:7px;margin-bottom:7px;margin-top:auto;margin-bottom:auto;text-align:left;"
	   align="left">
		<strong>
			<span style=";color:rgb(67,67,67);font-size:14px;font-family:'PingFang SC';">
				<span style="font-family:PingFang SC;">
					<strong>八、本政策如何更新</strong>
				</span>
			</span>
		</strong>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">1、我们的隐私政策可能变更。未经您明确同意，我们不会削减您按照本隐私政策所应享有的权利。我们会在本页面上发布对本政策所做的任何变更。对于重大变更，我们还会提供更为显著的通知（我们会通过包括但不限于邮件、短信或者浏览页面做特别提示等方式，说明隐私政策的具体变更内容）。</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">2、本政策所指的重大变更包括但不限于：</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			
			<span style="font-family:PingFang SC;">（1）我们的服务模式发生重大变化。如处理个人信息的目的、处理的个人信息类型、个人信息的使用方式等。</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			
			<span style="font-family:PingFang SC;">（2）我们在所有权结构、组织架构等方面发生重大变化。如业务调整、破产并购等引起的所有者变更等。</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			
			<span style="font-family:PingFang SC;">（3）个人信息共享、转让或公开披露的主要对象发生变化。</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			
			<span style="font-family:PingFang SC;">（4）您参与个人信息处理方面的权利及其行使方式发生重大变化。</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			
			<span style="font-family:PingFang SC;">（5）我们负责处理个人信息安全的责任部门、联络方式及投诉渠道发生变化时。</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			
			<span style="font-family:PingFang SC;">（6）个人信息安全影响评估报告表明存在高风险时。</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">3、我们还会将本政策的旧版本存档，供您查阅。</span>
		</span>
	</p>
	<p style="margin-top:7px;margin-bottom:7px;margin-top:auto;margin-bottom:auto;text-align:left;"
	   align="left">
		<strong>
			<span style=";color:rgb(67,67,67);font-size:14px;font-family:'PingFang SC';">
				<span style="font-family:PingFang SC;">
					<strong>九、如何联系我们</strong>
				</span>
			</span>
		</strong>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">如果您对本隐私政策有任何疑问、意见或建议，您可以通过如下方式与我们取得联系：</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">电子邮件：</span>
			<span style="font-family:PingFang SC;">dshr@cn.gree.com</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">电话：</span>
			<span style="font-family:PingFang SC;">0756-8570735</span>
		</span>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">注册地址：广东省珠海市香洲区前山金鸡西路</span>
			<span style="font-family:PingFang SC;">789号</span>
		</span>
	</p>
	<p style=";text-align:left;"
	   align="left">
		<br>
	</p>
	<p style="margin-top:5px;margin-bottom:10px;text-indent:10px;text-align:left;"
	   align="left">
		<span style=";color:rgb(67,67,67);font-size:12px;font-family:'PingFang SC';">
			<span style="font-family:PingFang SC;">一般情况下，我们将在</span>
			<span style="font-family:PingFang SC;">15 天内回复。如果您对我们的回复不满意，特别是我们的个人信息处理行为损害了您的合法权益，您还可以通过上述途径寻求解决方案。</span>
		</span>
	</p>
	<p>
		<br>
	</p>
</section>`

export { tagColor, regexp, PasswordStrength, passwordStrengthValidator, setEncrypt, logo, characterLevel, guid, passwordExp, newPasswordExp }
export type { CodeObject, ISendType };

