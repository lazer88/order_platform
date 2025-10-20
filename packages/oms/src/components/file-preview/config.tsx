enum FORMAT {
	IMAGE = 'img',
	VIDEO = 'video',
	AUDIO = 'audio',
	EXCEL = 'excel',
	WORD = 'word',
	PPT = 'ppt',
	DOC = 'embed'
}

const FORMAT_BASE = [FORMAT.IMAGE, FORMAT.VIDEO, FORMAT.AUDIO, FORMAT.DOC] as const

const format = {
	[FORMAT.IMAGE]: ['bmp', 'jpg', 'jpeg', 'jfif', 'pjpeg', 'pjp', 'png', 'gif', 'webp', 'avif', 'svg', 'ico'],
	[FORMAT.VIDEO]: ['mp4', 'm4v', 'webm', 'ogv', 'mov', 'mkv', '3gp'],
	[FORMAT.AUDIO]: ['mp3', 'ogg', 'oga', 'wav', 'aac', 'm4a', 'webm', 'flac'],
	[FORMAT.EXCEL]: ['xls', 'xlsx', 'xlsm', 'xlsb', 'csv'],
	[FORMAT.WORD]: ['doc', 'docx', 'docm', 'dot', 'dotx', 'dotm'],
	[FORMAT.PPT]: ['ppt', 'pptx', 'pptm', 'ppsx', 'ppsm', 'pps', 'pot', 'potx', 'potm'],
	[FORMAT.DOC]: ['pdf', 'html', 'htm', 'txt', 'log', 'md', 'xml', 'json', 'csv']
}

const MAX_PREVIEW_SIZE = 1024 * 1024 * 100

export { FORMAT, format, FORMAT_BASE, MAX_PREVIEW_SIZE }
