
const clientId = '403567536532-savgm4qhbo6uncve9lctjich5slr4taj.apps.googleusercontent.com'
const apiKey = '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'
export class GoogleDriveUtils implements BackupDriver {
    name = 'googledrive';
    async init() {
        await gapi.client.init({
            apiKey,
            // Your API key will be automatically added to the Discovery Document URLs.
            'discoveryDocs': ['https://people.googleapis.com/$discovery/rest'],
            // clientId and scope are optional if auth is not required.
            clientId,
            'scope': 'profile',
        })
    }
    auth(): Promise<string> {
        gapi.auth.authorize({
            client_id:clientId,
            scope: 'scope'
        },res=>{
            console.log(res)
        })
        throw new Error("Method not implemented.");
    }
    cancelAuth(): Promise<void> {
        throw new Error("Method not implemented.");
    }
    save(file: Blob): Promise<void> {
        throw new Error("Method not implemented.");
    }
    load(): Promise<BackupFile | undefined> {
        throw new Error("Method not implemented.");
    }
    isAuth(): Promise<boolean> {
        throw new Error("Method not implemented.");
    }
    delete(): Promise<void> {
        throw new Error("Method not implemented.");
    }
    getCacheKey(): string {
        throw new Error("Method not implemented.");
    }
    getToken(hash: string): Promise<string | undefined | null> {
        throw new Error("Method not implemented.");
    }
    getCode(hash: string): Promise<string | undefined | null> {
        throw new Error("Method not implemented.");
    }
    getTokenExpires(hash: string): string | undefined | null {
        throw new Error("Method not implemented.");
    }
    getTokenWithCode(code: string, hash: string): Promise<string | undefined | null> {
        throw new Error("Method not implemented.");
    }

}