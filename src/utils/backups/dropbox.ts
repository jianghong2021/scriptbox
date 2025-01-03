import { Dropbox, DropboxAuth } from "dropbox";
import { CacheUtils } from "../cache";

export namespace DropboxUtils {
    const authUtils = new DropboxAuth({
        accessToken: 'txi5og1owpaocma',
        clientId: 'txi5og1owpaocma',
    })

    export async function init() {
        const access_token = new URLSearchParams(location.href.split('#')[1]).get('access_token')
        if (access_token) {
            CacheUtils.set('dropbox-access-token', access_token, Date.now() + 1000 * 60 * 60 * 24 * 30)
        }
    }
    export async function auth() {
        try {
            const res = await authUtils.getAuthenticationUrl('http://localhost:5174/settings/')
            location.href = res.toString()
        } catch (error) {
            console.log(error)
        }
    }

    export async function getFiles() {
        const accessToken = await CacheUtils.get('dropbox-access-token')
        const dbx = new Dropbox({ accessToken,pathRoot:'/scripts%20dog' })
        const res = await dbx.fileRequestsList()
        console.log(res.result)
    }
}