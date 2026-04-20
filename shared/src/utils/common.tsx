import { REG_EXP } from "@/const"
import { Tooltip } from "antd"

 export const showStringByLength = (str: string | undefined, length: number, strForEmpty?: string) => {
    if (!str) return strForEmpty || ''

    return str.length > length ? (
        <Tooltip placement= "topLeft" title = { str } color = "#fff" styles = {{
        body: { color: '#333' }
    }
}>
    { str.slice(0, length) }...
</Tooltip>
	) : (
    str
)
 }
export const inputLimitedReg = (type: number) =>
	({
		1: /[^a-z0-9A-Z\u4e00-\u9fa5\u0800-\u4e00',.():;"![\]{}<>=?，。《》【】（）：；“”、？！‘’=]/g, //中英文数字、半角标点、全角标点
		2: /[^a-zA-Z0-9]/g, //英文数字
		3: REG_EXP[1], //手机号
		4: /^(0\d{2,3}-)?(\d{7,8})(-(\d{1,4}))?$/, //固定电话
		5: /[^a-z0-9A-Z\u4e00-\u9fa5\u3400-\u4db5]/g, //中英文数字
		6: new RegExp(
			/(?:^[\da-zA-Z\u4e00-\u9fa5-_~,.();:'"={}<>?!…\[\]]+?(?:[\ \da-zA-Z\u4e00-\u9fa5-_~,.();:'"={}<>?!…\[\]]+[\da-zA-Z\u4e00-\u9fa5-_~,.();:'"={}<>?!…\[\]])?$)/
		), // 中英文数字，半角标点符号
		7: /[^a-z0-9A-Z\u4e00-\u9fa5\u3400-\u4db5,.();:'"=+[\]{}?!_~，。《》【】（）：；“”、？！‘’=……—~ @ # $ ^ & * | \/ ￥ ——-]/g, //中英文数字、(半角/全角/特殊)符号
		8: /^\S.*\S$|(^\S{0,1}\S$)/g, //允许中间空格
		9: /[^0-9\uFF10-\uFF19.]/g, //半角数字，全角数字.
		10: /[^a-zA-Z\u4e00-\u9fa5\u3400-\u4db5]/g, //中英文
		11: /[^a-zA-Z\u4e00-\u9fa5\u3400-\u4db5,.();:'"=+[\]{}?!_~，。《》【】（）：；“”、？！‘’=……—~ @ # $ ^ & * | \/ ￥ ——-]/g //中英文、(半角/全角/特殊)符号
	}[type] || /[]/g)

export const showFileStringByLength = (str: string | undefined, length: number, strForEmpty?: string) => {
	if (!str) return strForEmpty || ''

	let fontLength = str.lastIndexOf('.')
	return fontLength > length ? (
		<Tooltip placement="topLeft" title={str} color="#fff" styles={{
                                body: { color: '#333' }
                            }}>
			...{str.slice(fontLength - length, str.length)}
		</Tooltip>
	) : (
		str
	)
}
