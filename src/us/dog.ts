import { callChromeMethod } from "./com"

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
            callChromeMethod('openSettings', undefined)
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

function camelCaseToDash(str: string) {
    return str.replace(/([A-Z])/g, '-$1').toLowerCase()
}

function parseStyle(styleSheet: CSSStyleSheet) {
    const matchs = [
        'background-color',
        'color',
        'border-color',
        'border',
        'box-shadow',
        'background'
    ]
    const ar: string[] = []
    for (const rule of styleSheet.cssRules) {
        const style = Reflect.get(rule, 'style')
        const st = Reflect.get(rule, 'selectorText')
        for (const key in style) {
            const sk = camelCaseToDash(key)
            const val = style[key]
            if (matchs.includes(sk) && val) {
                ar.push(`${sk}:${val}`)
            }
        }

        ar.push(`${st}{${ar.join(';')}}`)
    }

    return ar
}

export async function drakTheme() {
    const ar: string[] = []
    const styleSheets = document.styleSheets
    for (let i = 0; i < styleSheets.length; i++) {
        const styleSheet = styleSheets[i]
        if (styleSheet.href && !styleSheet.href.includes(location.host)) {
            const res:string = await callChromeMethod('xmlHttpRequest',styleSheet.href)
            const tmpStyle = new CSSStyleSheet()
            tmpStyle.replaceSync(res)
            const css = parseStyle(tmpStyle)
            ar.push(...css)
        } else {
            const css = parseStyle(styleSheet)
            ar.push(...css)
        }
    }
    console.log(ar)
}