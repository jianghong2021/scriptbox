import { StrUtils } from "./str"

export namespace BrowserUtils {
    export function getUrlFromCanvas(canvas: HTMLCanvasElement) {
        try {
            return canvas.toDataURL('image/png')
        } catch (error) {
            return ''
        }
    }
    export async function getResources() {
        const res: ResourceInfo[] = []
        //img
        const imgs = document.getElementsByTagName('img')
        const imgsRes: ResourceInfo[] = Array.from(imgs).map((img) => {
            return {
                name: StrUtils.getNameFromUrl(img.src),
                url: img.src,
                type: 'image',
                size: 0
            }
        })
        res.push(...imgsRes)
        //svg
        const svg = document.getElementsByTagName('svg')
        const svgRes: ResourceInfo[] = Array.from(svg).map((item, index) => {
            return {
                name: 'svg-' + index,
                url: URL.createObjectURL(new Blob([item.outerHTML], { type: 'image/svg+xml' })),
                type: 'image',
                size: 0
            }
        })
        res.push(...svgRes)

        //video
        const video = document.getElementsByTagName('video')
        const videoRes: ResourceInfo[] = Array.from(video).map((item) => {
            const res: ResourceInfo = {
                name: (item.src ? StrUtils.getNameFromUrl(item.src) : 'inactive video'),
                url: item.src,
                type: 'media',
            }
            if (!res.url) {
                const source = item.querySelector('source')
                if (source) {
                    res.url = source.src
                    res.name = StrUtils.getNameFromUrl(source.src)
                }
            }
            return res
        })

        res.push(...videoRes)

        //canvas
        const canvas = document.getElementsByTagName('canvas')
        const canvasRes: ResourceInfo[] = Array.from(canvas).map((item, index) => {
            return {
                name: 'canvas-' + index,
                url: BrowserUtils.getUrlFromCanvas(item),
                type: 'canvas',
                size: 0
            }
        })
        res.push(...canvasRes)

        //audio
        const audio = document.getElementsByTagName('audio')
        const audioRes: ResourceInfo[] = Array.from(audio).map((item) => {
            const res: ResourceInfo =  {
                name: StrUtils.getNameFromUrl(item.src),
                url: item.src,
                type: 'media',
            }
            if (!res.url) {
                const source = item.querySelector('source')
                if (source) {
                    res.url = source.src
                    res.name = StrUtils.getNameFromUrl(source.src)
                }
            }
            return res
        })
        res.push(...audioRes)

        // 去重
        const urls = res.map(item => item.url)
        const temp = new Set(urls)
        const newres = Array.from(temp).map(url => res.find(item => item.url === url))

        return newres
    }
}