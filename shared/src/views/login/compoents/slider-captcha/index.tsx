import { getSilderSwitch } from "@/api/login"
import { message } from "antd"
import React, { useImperativeHandle } from "react"

export interface ISliderCaptcha {
    silderInit: () => any
}

interface TableProps {
    onRequest: (value: string) => void
    setLoadingTrue?: () => void; 
    setLoadingFalse?: () => void;
}

const Index = React.forwardRef<Partial<ISliderCaptcha>, Partial<TableProps>>((props, ref) => {

    const { onRequest, setLoadingTrue, setLoadingFalse  } = props

    const openCaptch = () => {
        
        // 初始化滑块
        const captchaConfig = {
            // 请求验证码接口
            requestCaptchaDataUrl: `https://dun.gree.com/slider/gen?type=SLIDER`,
            // 验证验证码接口
            validCaptchaUrl: `https://dun.gree.com/slider/check?appId=business`,
            // 绑定的div
            bindEl: "#greeCaptcha",
            // 图片域名前缀
            imageUrlPrefix: 'https://malloss.gree.com',
            // 验证成功回调函数
            validSuccess: (res: any, c: any, t: { destroyWindow: () => void }) => {
                console.log("验证码验证成功回调...", res);
                console.log(res?.data);
                // getSilder(res?.data)
                // setTimeout(() => {
                //     getSilder(res?.data)
                // }, 2000);
                onRequest && onRequest(res?.data)
                // 销毁验证码
                t.destroyWindow();
            },
            // 关闭弹窗的拦截
            btnCloseFun: (el: any, t: { destroyWindow: () => void }) => {
                t.destroyWindow();
            },
        };
        // 弹出滑块窗
        try {
            (window as any)
                .initTAC(
                    "https://malloss.gree.com/gree-mall-v3/captcha/tac",
                    captchaConfig,
                    {}
                )
                .then((tac: { init: () => void }) => {
                    const element = document.getElementById('greeCaptcha');
                    if (element) {
                        element.style.display = 'block';
                    }
                    tac.init();
                    setLoadingFalse && setLoadingFalse()
                });
        } catch (e) {
            console.log(e);
            message.error('行为验证码模块调用失败')
            setLoadingFalse && setLoadingFalse()
        }
    }

    useImperativeHandle(ref, () => ({
        silderInit: async () => {
            setLoadingTrue && setLoadingTrue()
            // 开关
            let captchSwitch: any = true
            try{
                await getSilderSwitch()?.then(({ data }) => {
                    captchSwitch = data
                })
            }catch(e){
                console.log(e);
                setLoadingFalse && setLoadingFalse()
            }
            if(captchSwitch === true){
                openCaptch()
            }else{
                setLoadingFalse && setLoadingFalse()
                onRequest && onRequest('0')
            }
            
        }
    }))

    return <div id="greeCaptcha" style={{ display: 'none' }}></div>
})

export default Index