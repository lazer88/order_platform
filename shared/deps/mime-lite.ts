import mime, { getType, getExtension } from 'mime-lite'

mime.define({ 'application/gzip': ['tgz', 'gz'] }, true)
mime.define({ 'application/x-apple-diskimage': ['dmg'] }, true)

export { getType, getExtension }
