import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { dirname, join } from 'node:path';
import type { Plugin } from 'vite';
import type { ThirdPartyNotice } from './app/src/licenses/third-party-notice.ts';

type PackageJson = {
    name: string,
    version: string,
    license?: string,
    dependencies?: Record<string, string>,
};

const VIRTUAL_MODULE: string = 'virtual:third-party-notices';
const RESOLVED_VIRTUAL_MODULE: string = `\0${VIRTUAL_MODULE}`;
const NOTICES_FILE: string = 'THIRD-PARTY-NOTICES.txt';
const LICENSE_FILES: readonly string[] = ['LICENSE', 'LICENSE.md', 'LICENSE.txt', 'LICENCE', 'COPYING'];

function readPackageJson(packageDir: string): PackageJson {
    return JSON.parse(readFileSync(join(packageDir, 'package.json'), 'utf8')) as PackageJson;
}

function findPackageDir(name: string, fromDir: string): string {
    for (let dir: string = fromDir; ; dir = dirname(dir)) {
        const candidate: string = join(dir, 'node_modules', name);
        if (existsSync(join(candidate, 'package.json'))) {
            return realpathSync(candidate);
        }
        if (dirname(dir) === dir) {
            throw new Error(`Third-party notices: ${name} is not installed (looked from ${fromDir})`);
        }
    }
}

function readLicenseText(name: string, packageDir: string): string {
    const file: string | undefined = LICENSE_FILES.find((candidate: string) => existsSync(join(packageDir, candidate)));
    if (!file) {
        throw new Error(`Third-party notices: ${name} has no license file in ${packageDir}`);
    }
    return readFileSync(join(packageDir, file), 'utf8').trim();
}

function runtimeDependencies(pkg: PackageJson): string[] {
    // Type packages are never bundled, so they ship nothing that needs a notice.
    return Object.keys(pkg.dependencies ?? {}).filter((name: string) => !name.startsWith('@types/'));
}

export function readThirdPartyNotices(rootDir: string): ThirdPartyNotice[] {
    const notices: Map<string, ThirdPartyNotice> = new Map();
    const pending: { name: string, fromDir: string }[] = runtimeDependencies(readPackageJson(rootDir))
        .map((name: string) => ({ name, fromDir: rootDir }));
    for (let next: { name: string, fromDir: string } | undefined = pending.pop(); next; next = pending.pop()) {
        if (notices.has(next.name)) {
            continue;
        }
        const packageDir: string = findPackageDir(next.name, next.fromDir);
        const pkg: PackageJson = readPackageJson(packageDir);
        notices.set(next.name, {
            name: pkg.name,
            version: pkg.version,
            license: pkg.license ?? 'see the license text',
            text: readLicenseText(pkg.name, packageDir),
        });
        pending.push(...runtimeDependencies(pkg).map((name: string) => ({ name, fromDir: packageDir })));
    }
    return [...notices.values()].sort((a: ThirdPartyNotice, b: ThirdPartyNotice) => a.name.localeCompare(b.name));
}

export function formatThirdPartyNotices(notices: readonly ThirdPartyNotice[]): string {
    const separator: string = '-'.repeat(72);
    const sections: string[] = notices.map((notice: ThirdPartyNotice) =>
        `${notice.name} ${notice.version} (${notice.license})\n\n${notice.text}\n`);
    return `Freefall includes the following third-party software.\n\n${separator}\n\n${sections.join(`\n${separator}\n\n`)}`;
}

export function thirdPartyNotices(rootDir: string = process.cwd()): Plugin {
    return {
        name: 'freefall-third-party-notices',
        resolveId(id: string): string | undefined {
            return id === VIRTUAL_MODULE ? RESOLVED_VIRTUAL_MODULE : undefined;
        },
        load(id: string): string | undefined {
            return id === RESOLVED_VIRTUAL_MODULE
                ? `export const THIRD_PARTY_NOTICES = ${JSON.stringify(readThirdPartyNotices(rootDir))};`
                : undefined;
        },
        generateBundle(): void {
            this.emitFile({
                type: 'asset',
                fileName: NOTICES_FILE,
                source: formatThirdPartyNotices(readThirdPartyNotices(rootDir)),
            });
        },
    };
}
