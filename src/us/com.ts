
export function callChromeMethod<T>(method: string, arg: any): Promise<T> {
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

export function getResourceSuffix(res: ResourceInfo) {
    if (res.type === 'canvas') {
        return '.png'
    } else if (res.type === 'image') {
        if (res.name.includes('.jpg') || res.name.includes('.jpeg')) {
            return '.jpg'
        } else if (res.name.includes('svg')) {
            return '.svg'
        } else {
            return '.png'
        }
    } else if (res.type === 'media') {
        const matchAudio = res.name.match(/.(mp3|wav|ogg|m4a|aac)/)
        const matchVideo = res.name.match(/.(mp4|webm)/)
        if (matchAudio) {
            return matchAudio[0]
        } else if (matchVideo) {
            return matchVideo[0]
        } else {
            return '.mp4'
        }
    } else if (res.type === 'script') {
        return '.js'
    } else if (res.type === 'stylesheet') {
        return '.css'
    } else if (res.type === 'font') {
        return '.ttf'
    } else if (res.type === '3dmodle') {
        const match = res.name.match(/.(glb|gltf|fbx|obj|stl|ply|dae)/)
        if (match) {
            return match[0]
        } else {
            return '.glb'
        }
    } else {
        return ''
    }
}

export async function awaitTime(time: number) {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve(true)
        }, time)
    })
}