import { DropboxUtils } from "./dropbox";

export namespace Backups {
    export const state = {
        type: 'dropbox' as BackupsType
    }
    let driver: BackupDriver | undefined
    export async function init(t: BackupsType) {
        state.type = t
        switch (t) {
            case 'dropbox':
                driver = new DropboxUtils()
                break;
            default:
                break;
        }
        await driver?.init()
    }

    export async function save(ctx: ProjectItem[]) {
        if (!driver) {
            throw new Error('driver is undefined')
        }
        const text = JSON.stringify(ctx)
        const file = new Blob([text], { type: 'text/json' })
        return driver?.save(file)
    }

    export async function auth() {
        return driver?.auth()
    }

    export async function load() {
        if (!driver) {
            throw new Error('driver is undefined')
        }
        const file = await driver?.load()
        const decoder = new TextDecoder('utf-8');
        const text = decoder.decode(await file.arrayBuffer())
        return JSON.parse(text)
    }
}