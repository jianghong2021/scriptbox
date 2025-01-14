import * as msal from '@azure/msal-browser'
import { CacheUtils } from '../cache';
import { ACCESS_TOKEN_CAHCHE_KEY, AUTH_DIRECT_URL } from './conf';
import { AuthProviderCallback, Client } from "@microsoft/microsoft-graph-client";

const clientId = '77a52b9b-3b31-496e-aacc-307b60395beb'
const tenantId = '61458fde-e468-4dce-9880-106f073f13b7'
const API_BASE = 'https://graph.microsoft.com/v1.0/'
export class OneDriveUtils implements BackupDriver {
    name = 'oneDrive';
    app?: msal.IPublicClientApplication
    public CACHE_KEY = 'oneDrive-'
    public getCacheKey() {
        return this.CACHE_KEY + ACCESS_TOKEN_CAHCHE_KEY
    }
    async init() {
        this.app = await msal.createStandardPublicClientApplication({
            auth: {
                clientId,
                authority: `https://login.microsoftonline.com/${tenantId}`
            }
        })
        this.app?.initialize()
    }
    async getToken(hash: string) {
        if(!this.app){
            throw new Error('app not init')
        }
        const params = new URLSearchParams(hash)
        const code = params.get('code')
        if(!code){
            throw new Error('code not found')
        }
        const res = await this.app?.acquireTokenByCode({
            redirectUri: AUTH_DIRECT_URL,
            code: code,
            scopes: ['user.read','Files.Read','Files.ReadWrite']
        })
        console.log(res)
        return code
    }
    getTokenExpires(hash: string) {
        const params = new URLSearchParams(hash)
        return params.get('expires_in')
    }
    async auth() {
        const res = await this.app?.loginPopup({
            redirectUri: AUTH_DIRECT_URL,
            popupWindowParent: window,
            scopes: ['user.read','Files.Read','Files.ReadWrite']
        })
        if (!res) {
            throw new Error('auth failed')
        }
        console.log(res)
        return res?.accessToken
    }
    async save(file: Blob) {
        
    }
    async load(): Promise<BackupFile | undefined> {
        const accessToken = await CacheUtils.get(this.getCacheKey())
        const client = Client.init({
            authProvider: function (done: AuthProviderCallback): void {
                done(null,accessToken)
            }
        })
        const res = await client.api('/me/drive/root').get()
        console.log(res)
        throw new Error("Method not implemented.");
    }
    async isAuth() {
        const accessToken = await CacheUtils.get(this.getCacheKey())
        return !!accessToken
    }
    async delete() {
        throw new Error("Method not implemented.");
    }
}