function callChromeMethod<T>(method: string, arg: any): Promise<T> {
    return new Promise((resolve, reject) => {
        if (!chrome.runtime) {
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
// cache
export function getValue(key: string, defaultValue?: string) {
    return callChromeMethod<string>('getValue', { key, defaultValue })
}

export function setValue(key: string, value: string) {
    return callChromeMethod<string>('setValue', { key, value })
}

export function deleteValue(key: string) {
    return callChromeMethod<string>('deleteValue', { key })
}

export function listValues() {
    return callChromeMethod<string>('listValues', {})
}

//resourc
export function getResourceUrl(path: string) {
    return callChromeMethod<string>('getResourceUrl', { path })
}

//tabs
export function openInTab(url: string) {
    return callChromeMethod<string>('openInTab', { url })
}

//notification
export function notification(text: string, title?: string, image?: string, _onclick?: () => void) {
    return callChromeMethod<string>('notification', { text, title, image })
}

//command
export function registerMenuCommand(caption: string, commandFunc: () => void, accessKey: string) {
    return callChromeMethod<string>('registerMenuCommand', { caption, commandFunc, accessKey })
}

//clipboard
export function setClipboard(text: string) {
    return callChromeMethod<string>('setClipboard', { text })
}

//xhr
export async function xmlHttpRequest(details: any) {
    const { onerror, onload } = details
    try {
        const res = await callChromeMethod<string>('xmlHttpRequest', details)
        if (typeof onload === 'function') {
            onload(res)
        }
        return res
    } catch (error) {
        if (typeof onerror === 'function') {
            onerror(error)
        }
        return Promise.reject(error)
    }
}

export async function init() {
    const icon = await getResourceUrl('logo.png')
    let box = document.getElementById('script-dog-root')
    if (!box) {
        box = document.createElement('div')
        box.id = 'script-dog-root'
        box.attachShadow({ mode: 'open' })
        document.body.appendChild(box)
        const button = document.createElement('button')
        button.className = 'script-dog-button'
        button.innerHTML = `<img src="${icon}">`
        const style = document.createElement('style')
        style.innerHTML = `
        .script-dog-button{
            position: fixed;
            right: 1rem;
            bottom: 1rem;
            width: 2.5rem;
            height: 2.5rem;
            border-radius: 50%;
            background: #181818;
            z-index:9999;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            animation: flash 2s linear infinite;
        }
        .script-dog-button img{
            width: 1.5rem;
            height: 1.5rem;
        }
        @keyframes flash {
            0% {
                background: #E53935;
            }
            50% {
                background: #181818;
            }
            100% {
                background: #E53935;
            }
        }
        `
        box.shadowRoot?.appendChild(style)
        box.shadowRoot?.appendChild(button)
        button.onclick = () => {
            callChromeMethod('openSettings',undefined)
        }

    }
}