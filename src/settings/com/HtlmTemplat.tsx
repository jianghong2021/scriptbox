import { ComUtils } from "@/utils/Com"
import { Accessor, onCleanup, onMount } from "solid-js"
import 'grapesjs/dist/css/grapes.min.css';
import grapesjs, { Editor } from 'grapesjs';
import zh from 'grapesjs/locale/zh';
interface Props {
    content: Accessor<string[]>
    close?: () => void
}
const icClose = ComUtils.getResourceUrl('/icons/close.svg')
let editor: Editor
export default function (props: Props) {
    let box: any
    let blcok: any
    let style: any
    const initEditor = () => {
        if (!box) {
            return
        }
        const rect = box.getBoundingClientRect()
        editor = grapesjs.init({
            container: box,
            fromElement: true,
            storageManager: false,
            height: rect.height,
            width: rect.width,
            panels: { defaults: [] },
            avoidInlineStyle: false,
            i18n:{
                locale: 'zh',
                messages: {
                    zh,
                }
            },
            blockManager: {
                appendTo: blcok,
                blocks: [
                    {
                        id: 'section', // id is mandatory
                        label: '<b>Section</b>', // You can use HTML/SVG inside labels
                        attributes: { class: 'gjs-block-section' },
                        content: `<section>
                          <h1>This is a simple title</h1>
                          <div>This is just a Lorem text: Lorem ipsum dolor sit amet</div>
                        </section>`,
                      },
                      {
                        id: 'text',
                        label: 'Text',
                        content: '<div data-gjs-type="text">Insert your text here</div>',
                      },
                      {
                        id: 'image',
                        label: 'Image',
                        // Select the component once it's dropped
                        select: true,
                        // You can pass components as a JSON instead of a simple HTML string,
                        // in this case we also use a defined component type `image`
                        content: { type: 'image' },
                        // This triggers `active` event on dropped components and the `image`
                        // reacts by opening the AssetManager
                        activate: true,
                      },
                ]
            },
            styleManager: {
                appendTo: style
            }
        })
    }

    const saveCode = ()=>{
        console.log(editor.getHtml({
            cleanId: true
        }))
    }

    onMount(() => {
        initEditor()
    })

    onCleanup(() => {
        editor.destroy()
    })

    return <div class="fixed top-0 left-0 w-full h-full z-50 bg-[rgba(0,0,0,0.4)] p-8">
        <button class="absolute top-4 z-50 right-4 p-1 bg-[#F44336] rounded-full" onclick={props?.close}>
            <img class="w-6 h-6" src={icClose} alt="icClose" />
        </button>
        <div class="bg-[#303030] border border-[#5e5e5e] rounded-lg w-full h-full flex gap-1 overflow-y-auto">
            <div ref={blcok} class="w-[10%] h-full">

            </div>
            <div ref={box} class="w-[70%] h-full">

            </div>
            <div ref={style} class="w-[20%] h-full">

            </div>
        </div>
        <div class="absolute z-50 bottom-4 w-full left-0 flex items-center justify-center gap-8 mt-6 py-4">
            <button class="btn" onclick={props.close}>
                {ComUtils.tr('cancel')}
            </button>
            <button class="btn" onclick={saveCode}>
                {ComUtils.tr('save')}
            </button>
        </div>
    </div>
}