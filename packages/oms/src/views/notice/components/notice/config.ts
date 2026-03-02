import DictHandler, { ObjectMapStructure } from '@/utils/dict.handler'

const dict = await DictHandler(`notice_announcement_type,notice_announcement_status`, {
	valueToNumber: true,
	structure: ObjectMapStructure
})

export { dict }
