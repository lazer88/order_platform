import { version as reactVer } from 'react/package.json';
import { version as antdVer } from 'antd/package.json';

export const DependencyVersions = {
    react: reactVer,
    antd: antdVer
};

export function requireDependency<T>(name: string): T {
    if (!(window as any).__sharedDeps) {
        (window as any).__sharedDeps = {};
    }

    if (!(window as any).__sharedDeps[name]) {
        (window as any).__sharedDeps[name] = require(name);
    }

    return (window as any).__sharedDeps[name];
}