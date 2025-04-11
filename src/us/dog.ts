import { BrowserUtils } from "./browser"
import { awaitTime, callChromeMethod } from "./com"
//resourc
export function getResourceUrl(path: string) {
    return callChromeMethod<string>('getResourceUrl', { path })
}

export async function showRunLogo() {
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
        const styleUrl = await getResourceUrl('/style/dog.css')
        const res = await callChromeMethod<any>('xmlHttpRequest', { url: styleUrl, method: 'GET' })
        style.innerHTML = res.responseText
        box.shadowRoot?.appendChild(style)
        box.shadowRoot?.appendChild(button)
        button.onclick = () => {
            if (state.move) {
                return
            }
            callChromeMethod('openSettings', undefined)
        }
        const btnRect = button.getBoundingClientRect()
        const state = {
            down: false,
            move: false
        }
        const onmouseup = () => {
            state.down = false
            document.removeEventListener('mousemove', onmousemove)
            document.removeEventListener('mouseup', onmouseup)
        }
        const onmousemove = (e: MouseEvent) => {
            if (!state.down) {
                return
            }
            state.move = true
            button.style.left = `${e.clientX - btnRect.width / 2}px`
            button.style.top = `${e.clientY - btnRect.height / 2}px`
        }
        button.onmousedown = (e: MouseEvent) => {
            e.preventDefault()
            e.stopPropagation()
            state.move = false
            state.down = true
            document.addEventListener('mousemove', onmousemove)
            document.addEventListener('mouseup', onmouseup)
        }

    } else {
        box.style.display = 'block'
    }
}

export async function hideRunLogo() {
    const box = document.getElementById('script-dog-root')
    if (!box) {
        return
    }
    box.style.display = 'none'
}


export function hexToRgb(hex: string) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})?$/i.exec(hex);
    if (!result) {
        return null
    }
    return {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
        a: result[4] ? parseInt(result[4], 16) : 255
    }
}

export function parseRgba(rgba: string) {
    const result = /^rgba?\((\d+),(\d+),(\d+),?([\d.]+)?\)$/.exec(rgba);
    if (!result) {
        return null
    }
    return {
        r: parseInt(result[1], 10),
        g: parseInt(result[2], 10),
        b: parseInt(result[3], 10),
        a: result[4] ? parseFloat(result[4]) : 255
    }
}

//xhr
export async function httpRequest(details: any) {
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

export async function download(url: string, filename?: string) {
    callChromeMethod('downloadFile', { url, filename })
}

export async function downloadAll(ar: ResourceInfo[]) {
    const url = await BrowserUtils.downloadAll(ar)
    callChromeMethod('downloadFile', { url, filename:'resources.zip' })
}

export async function findResources(t?: ResourceInfoType) {
    return BrowserUtils.getResources(t)
}

export function openFile(text = false) {
    return BrowserUtils.openFile(text)
}

export function desktopCapture(sources: string[]) {
    return callChromeMethod('desktopCapture', sources)
}

export function cancelDesktopCapture(desktopMediaRequestId: number) {
    return callChromeMethod('cancelDesktopCapture', desktopMediaRequestId)
}

export function loadImage(url: string) {
    return BrowserUtils.loadImage(url)
}

export function readFile(file: File, type = 'text') {
    return BrowserUtils.readFile(file, type)
}

//notification
export function notification(text: string, title?: string, image?: string, _onclick?: () => void) {
    return callChromeMethod<string>('notification', { text, title, image })
}


export const GlobalMap: { [key: string]: any } = {}

export const EVENTS_PREFIX = 'script-dog-'

function callGlobalFunc(key: string, data: any) {
    if (typeof GlobalMap[key] === 'function') {
        GlobalMap[key](data)
    }
}

function registerEls(els: NodeListOf<Element>) {
    for (const el of els) {
        if (!(el instanceof HTMLElement)) {
            continue
        }
        const func = el.getAttribute(`data-${EVENTS_PREFIX}func`)
        if (!func) {
            continue
        }
        let args: any = el.getAttribute(`data-${EVENTS_PREFIX}args`)
        if (el.tagName === 'INPUT') {
            const input = el as HTMLInputElement
            if (input.type === 'button') {
                input.onclick = () => {
                    callGlobalFunc(func, input.value)
                }
            } else {
                if (!args) {
                    if (input.type === 'checkbox') {
                        args = input.checked
                    } else if (input.type === 'file') {
                        args = input.files
                    } else {
                        args = input.value
                    }
                }
                input.onchange = () => {
                    callGlobalFunc(func, args)
                }
            }

        } else if (el.tagName === 'SELECT') {
            const select = el as HTMLSelectElement
            if (!args) {
                args = select.value
            }
            select.onchange = () => {
                callGlobalFunc(func, args)
            }
        } else {
            el.onclick = () => {
                callGlobalFunc(func, args || el)
            }
        }
    }
}

/**
 * 注册事件以调用全局函数
 */
export async function registerEvents() {
    await awaitTime(700)
    const els = document.querySelectorAll(`[data-${EVENTS_PREFIX}func]`)
    registerEls(els)

    const shadows = document.querySelectorAll(`[data-shadow-root]`)
    for (const el of shadows) {
        const shadowRoot = el.shadowRoot
        if (!shadowRoot) {
            continue
        }
        const shadowEls = shadowRoot.querySelectorAll(`[data-${EVENTS_PREFIX}func]`)
        registerEls(shadowEls)
    }
}

export async function init() {
    console.log('script dog init')
}