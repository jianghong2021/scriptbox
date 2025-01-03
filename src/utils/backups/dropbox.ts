import { Dropbox, DropboxAuth, files } from "dropbox";
import { CacheUtils } from "../cache";
import { ACCESS_TOKEN_CAHCHE_KEY, BACKUP_NAME } from "./conf";

export class DropboxUtils implements BackupDriver {
    public authUtils = new DropboxAuth({
        clientId: 'txi5og1owpaocma',
    })

    public CACHE_KEY = 'dropbox-'

    public getCacheKey() {
        return this.CACHE_KEY + ACCESS_TOKEN_CAHCHE_KEY
    }

    public async isAuth() {
        const accessToken = await CacheUtils.get(this.getCacheKey())
        return !!accessToken
    }

    public async init() {
        const params = new URLSearchParams(location.href.split('#')[1])
        const access_token = params.get('access_token')
        if (access_token) {
            const expires_in = params.get('expires_in')
            CacheUtils.set(this.getCacheKey(), access_token, Date.now() + 1000 * Number(expires_in || 0))
        }
    }
    public async auth() {
        try {
            const res = await this.authUtils.getAuthenticationUrl(location.href, 'code', 'token', 'legacy')
            location.href = res.toString()
        } catch (error) {
            console.log(error)
        }
    }

    public async load(): Promise<BackupFile | undefined> {
        const accessToken = await CacheUtils.get(this.getCacheKey())
        const dbx = new Dropbox({ accessToken })
        const res = await dbx.filesListFolder({ path: '' })
        const meta = res.result.entries.find(item => item.name === BACKUP_NAME)
        if (!meta) {
            return
        }
        const data = meta as files.FileMetadataReference
        const file = await dbx.filesDownload({ path: data.id })

        return {
            file: (file.result as any).fileBlob,
            id: data.id
        }
    }

    public async save(file: Blob) {
        const accessToken = await CacheUtils.get(this.getCacheKey())
        const dbx = new Dropbox({ accessToken })
        await dbx.filesUpload({
            path: '/' + BACKUP_NAME,
            contents: file
        })
    }

    public async delete() {
        const accessToken = await CacheUtils.get(this.getCacheKey())
        const dbx = new Dropbox({ accessToken })
        await dbx.filesDeleteV2({
            path:'/' + BACKUP_NAME
        })
    }

}