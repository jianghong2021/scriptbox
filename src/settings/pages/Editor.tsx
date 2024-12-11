import 'blockly/blocks';
import * as zh from 'blockly/msg/zh-hans';
import { CustomBlocks } from '../blocks';
import * as Blockly from 'blockly/core';
import { createSignal, onCleanup, onMount } from "solid-js";
import DarkTheme from '@blockly/theme-dark';
import { useSearchParams } from "@solidjs/router"
import { ProjectService } from '@/service/projects-api';
import { javascriptGenerator } from 'blockly/javascript';
import { ComUtils } from '@/utils/Com';
import { EditorState } from "@codemirror/state"
import { EditorView, basicSetup } from "codemirror"
import { javascript } from "@codemirror/lang-javascript"
import { oneDark } from "@codemirror/theme-one-dark";
import { TextEditorConfig } from '../config/text-editor';
import { MessageBox } from '@/utils/messagebox';
enum EditorType {
    Blockly,
    Text
}

const blocklyIcon = ComUtils.getResourceUrl('/icons/blockly_36.png')
const textIcon = ComUtils.getResourceUrl('/icons/obj.svg')
const saveIcon = ComUtils.getResourceUrl('/icons/save.svg')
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

    const initTextEditor = async () => {
        const res = source()
        workspace = new EditorView({
            state: EditorState.create({
                doc: res?.code || TextEditorConfig.getEmptyTemplate(),
                extensions: [
                    basicSetup,
                    TextEditorConfig.getCustomCompletion(),
                    javascript(),
                    oneDark,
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
                code: TextEditorConfig.getEmptyTemplate(),
                source: "",
                installTime: Date.now(),
                author: "local user",
                version: "1.0.0",
                enabled: true
            }
        }
        if (editorType() === EditorType.Blockly && workspace instanceof Blockly.WorkspaceSvg) {
            try {
                const code = javascriptGenerator.workspaceToCode(workspace);
                data.code = TextEditorConfig.getEmptyTemplate(code)
            } catch (error: any) {
                workspace.highlightBlock(error.message)
                MessageBox.error('args error')
                console.error(error)
                return
            }
            const state = Blockly.serialization.workspaces.save(workspace)
            data.source = JSON.stringify(state)

        } else if (editorType() === EditorType.Text && workspace instanceof EditorView) {
            data.code = workspace.state.doc.toString()
        }

        try {
            const encoder = new TextEncoder()
            data.size = encoder.encode(data.code + data.source).length
            setSource(data)
            ProjectService.save(data)
            await ComUtils.callChromeMethod('registScripts', {})
            MessageBox.success('保存成功')
        } catch (error) {
            console.log(error)
            MessageBox.success('保存失败')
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
        <div class="absolute z-[999] top-0 right-0 flex items-center gap-2 p-4">
            <button title={Blockly.Msg['blockly']} onclick={() => changeEditor(EditorType.Blockly)}>
                <img class='w-6 h-6' src={blocklyIcon} alt="blocklyIcon" classList={{ 'opacity-40': editorType() === EditorType.Blockly }} />
            </button>
            <button title={Blockly.Msg['text_code']} onclick={() => changeEditor(EditorType.Text)} classList={{ 'opacity-40': editorType() === EditorType.Text }}>
                <img class='w-6 h-6' src={textIcon} alt="textIcon" />
            </button>
            <button title={Blockly.Msg['save']} onclick={saveCode}>
                <img class='w-6 h-6' src={saveIcon} alt="saveIcon" />
            </button>
        </div>
        <div ref={box} class='w-full h-full'></div>
    </div>
}