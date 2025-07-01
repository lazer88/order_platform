const event: { [key: string]: (e: any) => void } = {}
//就是一个字符串，对应一组回调函数
//callback就是事件对象的回调函数
const $on = (eventName: string, callback: any) => {  //eventName就是事件名
    event[eventName] = callback
}

const $emit = (eventName: string, data?: any) => {
    const callback = event[eventName]
    if (callback) {
        callback(data)
    }
}

const $off = (eventName: string) => {
    delete event[eventName]
}

export default { $emit, $on, $off }