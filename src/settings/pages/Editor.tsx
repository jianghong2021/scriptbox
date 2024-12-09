import 'blockly/blocks';
import * as zh from 'blockly/msg/zh-hans';
import { CustomBlocks } from '../blocks';
import * as Blockly from 'blockly/core';
import { createSignal, onCleanup, onMount } from "solid-js";
import DarkTheme from '@blockly/theme-dark';
import { useSearchParams } from "@solidjs/router"
import { ProjectService } from '@/service/projects-api';
import { javascriptGenerator } from 'blockly/javascript';
import { ComUtils } from '@/utils/com';
// import { ComUtils } from '@/utils/com';
import { EditorState } from "@codemirror/state"
import {EditorView, basicSetup} from "codemirror"
import {javascript} from "@codemirror/lang-javascript"
import {autocompletion} from "@codemirror/autocomplete"
// import { defaultHighlightStyle } from "@codemirror/highlight";
enum EditorType {
    Blockly,
    Text
}

export default function () {
    let box: any
    let workspace: Blockly.WorkspaceSvg | EditorView
    const [query] = useSearchParams()
    const [source, setSource] = createSignal<ProjectItem>()
    const [editorType, setEditorType] = createSignal<EditorType>(EditorType.Blockly)
    const initBlocklyEditor = async () => {

        const coreBlocks = CustomBlocks.getCoreBlocks()
        workspace = Blockly.inject(box, {
            toolbox: {
                contents: coreBlocks
            },
            zoom: {
                controls: true,
                wheel: true,
                startScale: 1.0,
                maxScale: 3,
                minScale: 0.3,
                scaleSpeed: 1.2,
                pinch: true
            },
            theme: DarkTheme,
            media: ComUtils.getResourceUrl('/blockly/media'),
        });
        const res = source()
        if (!res) {
            return
        }
        try {
            const state = JSON.parse(res.source)
            Blockly.serialization.workspaces.load(state, workspace)
        } catch (error) {
            console.log('load source error', error)
        }
    }

    const loadSource = async () => {
        const res = await ProjectService.one(query.id as any).catch(() => undefined)
        setSource(res)
        if (res && res.source && workspace instanceof Blockly.WorkspaceSvg) {
            try {
                const state = JSON.parse(res.source)
                Blockly.serialization.workspaces.load(state, workspace)
            } catch (error) {
                console.log('load source error', error)
            }
        }
    }

    const saveCode = async () => {
        let data = source()
        if (!data) {
            data = {
                id: 0,
                name: "untitled",
                matches: ['*://*/*'],
                code: "console.log('hello script')",
                source: "",
                installTime: Date.now(),
                author: "local user",
                version: "1.0.0",
                enabled: true
            }
        }
        if (editorType() === EditorType.Blockly && workspace instanceof Blockly.WorkspaceSvg) {
            const code = javascriptGenerator.workspaceToCode(workspace);
            data.code = code
            const state = Blockly.serialization.workspaces.save(workspace)
            data.source = JSON.stringify(state)
            console.log(code)
        }

        try {
            ProjectService.save(data)
            await ComUtils.callChromeMethod('registScripts', {})
        } catch (error) {
            console.log(error)
        }
    }

    const initTextEditor = async () => {
        const res = source()
        workspace = new EditorView({
            state: EditorState.create({
                doc: res?.code || "//script dog",
                extensions: [
                    basicSetup,
                    autocompletion(),
                    javascript(),
                ]
            }),
            parent: box
        })
        
    }

    const changeEditor = async (t: EditorType) => {
        if (editorType() === t) {
            return
        }
        setEditorType(t)
        clearEditor()
        if (t === EditorType.Blockly) {
            await initBlocklyEditor()
        } else {
            initTextEditor()
        }
    }

    const clearEditor = () => {
        if (workspace instanceof Blockly.WorkspaceSvg) {
            workspace.dispose()
        } else if (workspace instanceof EditorView) {
            workspace.destroy()
        }
    }

    onMount(async () => {
        Blockly.setLocale(zh as any);
        await CustomBlocks.setCustonLocale('zh');
        CustomBlocks.init()
        await initBlocklyEditor()
        await loadSource()
    })

    onCleanup(() => {
        clearEditor()
    })
    return <div class='w-full h-full relative'>
        <div class="absolute z-[999] top-0 right-0 flex items-center gap-6 p-4">
            <button class="btn" onclick={() => changeEditor(EditorType.Blockly)}>
                Blockly
            </button>
            <button class="btn" onclick={() => changeEditor(EditorType.Text)}>
                Text
            </button>
            <button class="btn" onclick={saveCode}>
                Save
            </button>
        </div>
        <div ref={box} class='w-full h-full'></div>
    </div>
}