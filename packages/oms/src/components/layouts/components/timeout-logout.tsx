import { closeLogin } from "@/api/login";
import { setLayoutsLoading } from "@/store/features/counter";
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks';
import { Modal } from '@shared/deps/antd';
import { ReactNode, useEffect, useState } from '@shared/deps/react';
import { useDispatch } from "react-redux";
import { myChannel } from "./header";

interface IModalData {
    open?: boolean
    title?: string
    content?: ReactNode
    okText?: string
    cancelText?: string
    onOk?: (e: React.MouseEvent<HTMLElement>) => void
    onCancel?: (e: React.MouseEvent<HTMLElement>) => void
}

export default function Index() {
    const dispatch = useDispatch()
    const [modalData, setModalData] = useSetState<IModalData>({
        open: false,
        title: '提示',
        content: '',
        okText: '立即退出登录',
        cancelText: '取消',
        onOk: () => console.log('111'),
        onCancel: () => console.log('111')
    })

    const clearUserInfo = () => {
        return new Promise<void>((resolve, reject) => {
            dispatch(setLayoutsLoading(true))
            closeLogin()
                .then(() => {
                    myChannel.postMessage('退出登录')
                    Object.keys(localStorage).map(key => {
                        if (/oms/.test(key) && key !== 'oms-device-key') {
                            localStorage.removeItem(key)
                        }
                    })
                    location.reload()
                    // 清除本地缓存
                    // localStorage.clear()
                    // 清空用户路由权限
                    // props?.setRoutes([])
                    // 清空菜单
                    // dispatch(setMenus([]))
                    // 回到主页
                    // window.location.reload()
                    window.location.href = '/admin/login'
                    // dispatch(setLayoutsLoading(false))
                    resolve()
                })
                .catch(() => {
                    reject()
                })
        })
    }


    const [userActivityTimerArray, setUserActivityTimerArray] = useState<NodeJS.Timeout[]>([])

    const resetUserActivityTimer = useMemoizedFn(() => {
        let userActivityTimer: NodeJS.Timeout
        for (let i in userActivityTimerArray) {
            clearTimeout(userActivityTimerArray[i])
            userActivityTimerArray.splice(Number(i), 1)
            setUserActivityTimerArray([])
        }
        userActivityTimer = setTimeout(() => {
            let time = 30
            const clearMess = () => {
                clearInterval(timer)
                resetUserActivityTimer()
            }
            setModalData({
                open: true,
                content: `用户长时间未操作、将在${time}秒后退出登录状态`,
                onOk: clearUserInfo,
                onCancel: () => {
                    setModalData({ open: false })
                    clearMess()
                    let timee = 2
                    const tryTimer = setInterval(() => {
                        timee -= 1
                        if (timee && timee >= 0) {
                            myChannel.postMessage('取消')
                            clearMess()
                        } else {
                            clearInterval(tryTimer)
                        }
                    }, 1000)
                }
            })
            const timer = setInterval(() => {
                time -= 1
                if (timer && time >= 0) {
                    setModalData({
                        open: true,
                        content: `用户长时间未操作、将在${time}秒后退出登录状态`,
                    })
                    myChannel.onmessage = function (event) {
                        // console.log(event.data);
                        if (event.data === '退出登录') {
                            clearUserInfo()
                        } else {
                            clearInterval(timer)
                            resetUserActivityTimer()
                            setModalData({ open: false })
                        }
                    }
                } else {
                    setModalData({ open: false })
                    clearInterval(timer)
                    clearUserInfo()
                }
            }, 1000)

        }, 30 * 60 * 1000)    // 半小时的时间
        setUserActivityTimerArray([userActivityTimer])

    })

    useEffect(() => {
        // 向该频道发送消息
        myChannel.postMessage('打开页签')
        myChannel.onmessage = function (event) {
            if (event.data === '退出登录') {
                console.log('来着了')
                clearUserInfo()
            } else {
                resetUserActivityTimer()
            }
        }
        resetUserActivityTimer()
        document.addEventListener('click', () => {
            resetUserActivityTimer()
            myChannel.postMessage('点击')
        })
        document.addEventListener('keydown', () => {
            resetUserActivityTimer()
            myChannel.postMessage('按下')
        })
    }, [])

    return <Modal
        open={modalData.open}
        title={modalData.title}
        onOk={modalData.onOk}
        okText={modalData.okText}
        cancelText={modalData.cancelText}
        onCancel={modalData.onCancel}
        maskClosable={true}
    >
        {modalData.content}
    </Modal>
}