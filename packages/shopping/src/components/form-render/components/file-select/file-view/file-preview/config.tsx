enum FORMAT {
	IMAGE = 'img',
	VIDEO = 'video',
	AUDIO = 'audio',
	DOC = 'iframe'
}

const format = {
	[FORMAT.IMAGE]: ['bmp', 'jpg', 'jpeg', 'jfif', 'pjpeg', 'pjp', 'png', 'gif', 'webp', 'avif', 'svg', 'ico'],
	[FORMAT.VIDEO]: ['mp4', 'm4v', 'webm', 'ogv', 'mov', 'mkv', '3gp'],
	[FORMAT.AUDIO]: ['mp3', 'ogg', 'oga', 'wav', 'aac', 'm4a', 'webm', 'flac'],
	[FORMAT.DOC]: ['pdf', 'html', 'htm', 'txt', 'log', 'md', 'xml', 'json', 'csv']
}

export { FORMAT, format }
