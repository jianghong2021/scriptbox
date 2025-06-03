import * as zh from 'blockly/msg/zh-hans';
import * as zh_hant from 'blockly/msg/zh-hant';
import * as en from 'blockly/msg/en';
import { CustomBlocks } from '../blocks';
import * as Blockly from 'blockly/core';
import { createEffect, createSignal, onCleanup, onMount, Show } from "solid-js";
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
import { BrowserUtils } from '@/utils/browser';
import { ChromeClient } from '@/utils/chrome-client';
import { setTitle } from "@/store/tabs";
import '@/assets/css/editor.css'
import { Backups } from '@/utils/backups';

enum EditorType {
    Blockly,
    Text
}

const refreshtIcon = ComUtils.getResourceUrl('/icons/refresh.svg')
const importIcon = ComUtils.getResourceUrl('/icons/import.svg')
const blocklyIcon = ComUtils.getResourceUrl('/icons/blockly_36.png')
const textIcon = ComUtils.getResourceUrl('/icons/obj.svg')
const saveIcon = ComUtils.getResourceUrl('/icons/save.svg')
const saveAsIcon = ComUtils.getResourceUrl('/icons/save-as.svg')
const runIcon = ComUtils.getResourceUrl('/icons/run.svg')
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
        workspace.addChangeListener(() => {
            (workspace as Blockly.WorkspaceSvg).highlightBlock(null)
        })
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
                MessageBox.error(ComUtils.tr('load_fail'))
            }
        }
    }

    const importCode = async () => {
        try {
            const res: string = await BrowserUtils.openFile()
            if (workspace instanceof Blockly.WorkspaceSvg) {
                const state = JSON.parse(res)
                Blockly.serialization.workspaces.load(state, workspace)
            }
        } catch (error) {
            MessageBox.error(ComUtils.tr('load_fail'))
            console.log(error)
        }
    }

    const saveAsCode = () => {
        let item = source()
        if (item?.external) {
            return
        }
        if (editorType() === EditorType.Blockly && workspace instanceof Blockly.WorkspaceSvg) {
            const state = Blockly.serialization.workspaces.save(workspace)
            const data = JSON.stringify(state)
            ChromeClient.download(data, `${source()?.id}.json`, 'application/json')

        } else if (editorType() === EditorType.Text && workspace instanceof EditorView) {
            const data = workspace.state.doc.toString()
            ChromeClient.download(data, `${source()?.id}.js`, 'application/javascript')
        }
    }

    const saveCode = async () => {
        let data = source()
        if (data?.external) {
            return
        }
        if (!data) {
            const id = ProjectService.getId()
            data = {
                id: id,
                name: "untitled",
                type: 'content',
                description: "",
                matches: ['*://*/*'],
                code: TextEditorConfig.getEmptyTemplate(),
                source: "",
                installTime: Date.now(),
                author: "script dog",
                version: "1.0.0",
                enabled: true,
                useDog: true,
                useGM: false,
                runAt: 'document_idle',
                templates: {},
                requires: []
            }
        }
        data.updateTime = Date.now()
        if (editorType() === EditorType.Blockly && workspace instanceof Blockly.WorkspaceSvg) {
            try {
                const code = javascriptGenerator.workspaceToCode(workspace);
                data.code = TextEditorConfig.getEmptyTemplate(code)
            } catch (error: any) {
                workspace.highlightBlock(error.message)
                MessageBox.error(ComUtils.tr('args_error'))
                console.log(error)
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
            await ProjectService.save(data)
            Backups.autoBackup()
            MessageBox.success(ComUtils.tr('save_success'))
        } catch (error) {
            console.log(error)
            MessageBox.success(ComUtils.tr('save_fail'))
        }
    }

    const refreshProject = () => {
        ComUtils.callChromeMethod('updateScripts', {}).then(() => {
            MessageBox.success(ComUtils.tr('refresh_success'))
        }).catch(() => {
            MessageBox.error(ComUtils.tr('refresh_fail'))
        })
    }

    const runScript = (item?: ProjectItem) => {
        if (!item) {
            return
        }
        if (item.type === 'content') {
            return;
        }
        saveCode().then(() => {
            return ComUtils.callChromeMethod('runScript', { id: item.id,sw:screen.width,sh:screen.height })
        }).then(() => {
            if (item.type === 'sidePanel') {
                ComUtils.callChromeMethod('openSidePanel', undefined)
            }
            MessageBox.success(ComUtils.tr('run_success'))
        }).catch((err) => {
            console.log(err)
            MessageBox.error(ComUtils.tr('run_fail'))
        })
    }

    createEffect(() => {
        setTitle(source()?.name || 'untitled')
    })

    onMount(async () => {
        Blockly.setLocale(en as any);
        await CustomBlocks.setCustonLocale('en');
        if (chrome.i18n) {
            const lang = chrome.i18n.getUILanguage()
            console.log('lang', lang)
            if (lang === 'zh-CN') {
                Blockly.setLocale(zh as any);
                await CustomBlocks.setCustonLocale('zh-CN');
            } else if (lang === 'zh-TW') {
                Blockly.setLocale(zh_hant as any);
                await CustomBlocks.setCustonLocale('zh-TW');
            }

        }

        CustomBlocks.init()
        await initBlocklyEditor()
        await loadSource()
    })

    onCleanup(() => {
        setTitle('')
        clearEditor()
    })
    return <div class='w-full h-full relative overflow-hidden'>
        <div class="toolbar absolute z-[999] top-0 right-0 flex items-center justify-end gap-2 p-2">
            <Show when={source() && source()?.type && source()?.type === 'content'}>
                <button title={ComUtils.tr('refresh')} onclick={refreshProject}>
                    <img class='w-6 h-6' src={refreshtIcon} alt="refreshtIcon" />
                </button>
            </Show>
            <Show when={source() && source()?.type && (source()?.type === 'sidePanel' || source()?.type === 'window')}>
                <button title={ComUtils.tr('run')} onclick={() => runScript(source())}>
                    <img class="w-5 h-5" src={runIcon} alt="run" />
                </button>
            </Show>
            <Show when={editorType() === EditorType.Blockly && source()?.external !== true}>
                <button title={ComUtils.tr('import')} onclick={importCode}>
                    <img class='w-6 h-6' src={importIcon} alt="importIcon" />
                </button>
            </Show>
            <button title={ComUtils.tr('blockly')} onclick={() => changeEditor(EditorType.Blockly)}>
                <img class='w-6 h-6' src={blocklyIcon} alt="blocklyIcon" classList={{ 'opacity-40': editorType() === EditorType.Blockly }} />
            </button>
            <button title={ComUtils.tr('text_code')} onclick={() => changeEditor(EditorType.Text)} classList={{ 'opacity-40': editorType() === EditorType.Text }}>
                <img class='w-6 h-6' src={textIcon} alt="textIcon" />
            </button>
            <Show when={source()?.external !== true}>
                <button title={ComUtils.tr('save')} onclick={saveCode}>
                    <img class='w-6 h-6' src={saveIcon} alt="saveIcon" />
                </button>
                <button title={ComUtils.tr('save_as')} onclick={saveAsCode}>
                    <img class='w-6 h-6' src={saveAsIcon} alt="saveAsIcon" />
                </button>
            </Show>
        </div>
        <div ref={box} class='h-full w-full overflow-y-auto'></div>
    </div>
}