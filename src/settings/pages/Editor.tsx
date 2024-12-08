import 'blockly/blocks';
import * as zh from 'blockly/msg/zh-hans';
import { CustomBlocks } from '../blocks';
import * as Blockly from 'blockly/core';
import { createSignal, onCleanup, onMount } from "solid-js";
import DarkTheme from '@blockly/theme-dark';
import { useSearchParams } from "@solidjs/router"
import { ProjectService } from '@/service/projects-api';
import { javascriptGenerator } from 'blockly/javascript';

export default function () {
    let box: any
    let workspace: Blockly.WorkspaceSvg
    const [query] = useSearchParams()
    const [source, setSource] = createSignal<ProjectItem>()
    const initEditor = async () => {
        Blockly.setLocale(zh as any);
        await CustomBlocks.setCustonLocale('zh');
        CustomBlocks.init()
        const coreBlocks = CustomBlocks.getCoreBlocks()
        workspace = Blockly.inject(box, { toolbox: {
            contents:coreBlocks
        }, theme: DarkTheme });
    }

    const loadSource = async () => {
        const res = await ProjectService.one(query.id as any).catch(() => undefined)
        setSource(res)
    }

    const saveCode = () => {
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
        const code = javascriptGenerator.workspaceToCode(workspace);

        data.code = code
        data.source = code
        // ProjectService.save(data)
        console.log(code)
    }

    onMount(() => {
        loadSource()
        initEditor()
    })

    onCleanup(() => {
        workspace?.dispose()
    })
    return <div class='w-full h-full relative'>
        <div class="absolute z-[999] top-0 right-0 flex items-center gap-6 p-4">
            <button class="btn" onclick={saveCode}>
                Save
            </button>
        </div>
        <div ref={box} class='w-full h-full'></div>
    </div>
}