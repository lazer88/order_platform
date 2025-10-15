import { ADMIN_API, post } from '@/api/request'

const getTicket = () => post(`${ADMIN_API}/external/users/getTicket`)

export { getTicket }
