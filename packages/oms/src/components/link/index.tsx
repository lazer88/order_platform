import React from '@shared/deps/react'
import { Link as RouterLink, LinkProps } from 'react-router-dom'
import { toAdminPath } from '@/const'
import { resolveTo } from '@shared/src/utils/router-to'

const Link: React.FC<LinkProps> = ({ to, ...rest }) => <RouterLink to={resolveTo(to, toAdminPath)} {...rest} />

export default Link
