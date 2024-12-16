
function callChromeMethod<T>(method: string, arg: any): Promise<T> {
    return new Promise((resolve, reject) => {
        if(!chrome.runtime) {
            reject('chrome: runtime not found')
        }
        chrome.runtime.sendMessage({ type: method, data: arg }, (result: ChromeResponse) => {
            if (!result) {
                reject('chrome: unknown error,method:' + method)
            }
            if (result?.state) {
                resolve(result?.data)
            } else {
                reject(result?.message)
            }

        })
    })
}

export function GM_info(){
    return callChromeMethod('GM_info', {})
}