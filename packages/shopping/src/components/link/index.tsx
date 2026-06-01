import React from '@shared/deps/react'
import { Link as RouterLink, LinkProps } from 'react-router-dom'
import { toPath } from '@/const'
import { resolveTo } from '@shared/src/utils/router-to'

const Link: React.FC<LinkProps> = ({ to, ...rest }) => <RouterLink to={resolveTo(to, toPath)} {...rest} />

export default Link
