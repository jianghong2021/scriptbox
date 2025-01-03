import { Dropbox, DropboxAuth, files } from "dropbox";
import { CacheUtils } from "../cache";
import { ACCESS_TOKEN_CAHCHE_KEY, BACKUP_NAME } from "./conf";

export class DropboxUtils implements BackupDriver {
    public authUtils = new DropboxAuth({
        accessToken: 'txi5og1owpaocma',
        clientId: 'txi5og1owpaocma',
    })

    public CACHE_KEY = 'dropbox-'

    public getCacheKey() {
        return this.CACHE_KEY + ACCESS_TOKEN_CAHCHE_KEY
    }

    public async init() {
        const access_token = new URLSearchParams(location.href.split('#')[1]).get('access_token')
        if (access_token) {
            CacheUtils.set(this.getCacheKey(), access_token, Date.now() + 1000 * 60 * 60 * 24 * 30)
        }
    }
    public async auth() {
        try {
            const res = await this.authUtils.getAuthenticationUrl('http://localhost:5174/settings/')
            location.href = res.toString()
        } catch (error) {
            console.log(error)
        }
    }

    public async load() {
        const accessToken = await CacheUtils.get(this.getCacheKey())
        const dbx = new Dropbox({ accessToken })
        const res = await dbx.filesListFolder({ path: '' })
        const meta = res.result.entries[0] as files.FileMetadataReference
        const file = await dbx.filesDownload({ path: meta.id })
        
        return (file.result as any).fileBlob
    }

    public async save(file: Blob) {
        const accessToken = await CacheUtils.get(this.getCacheKey())
        const dbx = new Dropbox({ accessToken })
        dbx.filesUpload({
            path: BACKUP_NAME,
            contents: file
        })
    }
}