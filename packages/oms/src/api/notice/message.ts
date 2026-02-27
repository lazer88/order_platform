import { get, post, put, NOTICE_API } from '@/api/request'

// 未读消息数量
const getMessageUnreadCount = () => get(`${NOTICE_API}/messagePushRecordDetail/getUnreadMessageCount`)

// 消息分页
const getMessagePage = (data: object) => post(`${NOTICE_API}/messagePushRecordDetail/page`, { data })

// 根据ID设置消息已读
const setMessageReadById = (id: number) => put(`${NOTICE_API}/messagePushRecordDetail/readMessage/${id}`)

// 设置所有消息已读
const setAllMessageRead = () => put(`${NOTICE_API}/messagePushRecordDetail/allRead`)

export { getMessageUnreadCount, getMessagePage, setMessageReadById, setAllMessageRead }
