import { ProjectService } from "@/service/projects-api"
import { ComUtils } from "@/utils/Com"
import { createSignal, For, onMount, Show } from "solid-js"
import '@/assets/css/win-popup.css'

export default function Popup() {
    const [projects, setProjects] = createSignal<ProjectItem[]>([])
    const [errMsg, setErrMsg] = createSignal('')
    const [isDev, setIsDev] = createSignal(true)
    const loadData = async () => {
        const dev = await ComUtils.callChromeMethod<boolean>('isDev', {})
            .catch(() => false)
        setIsDev(dev)
        const data = await ProjectService.list()
        setProjects(data.filter(i => i.type === 'sidePanel' || i.type === 'window'))
    }

    const runScript = async (item: ProjectItem) => {
        if (item.type === 'content') {
            return;
        }
        try {
            await ComUtils.callChromeMethod('runScript', { id: item.id,sw:screen.width,sh:screen.height })
            if (item.type === 'sidePanel') {
                await ComUtils.callChromeMethod('openSidePanel', undefined)
            }
            window.close()
        } catch (error) {
            console.log(error)
            setErrMsg(ComUtils.tr('run_fail'))
        }
    }

    const openManager = () => {
        ComUtils.callChromeMethod('openSettings', undefined)
    }

    const openExtensionPage = () => {
        if(navigator.userAgent.toLowerCase().indexOf('edge') >= 0){
            ComUtils.callChromeMethod('openTab', { url: 'edge://extensions/' })
        }else{
            ComUtils.callChromeMethod('openTab', { url: 'chrome://extensions/' })
        }
        
    }

    onMount(() => {
        ComUtils.callChromeMethod('initPopup', undefined)
        loadData()
    })

    const DevWarn = <>
        <div class="flex justify-end items-center gap-4 mb-4">
            <a class="text-[#42A5F5] underline text-xs" href="https://jianghong2021.github.io/script-dog-doc/" target="_blank" rel="noopener noreferrer">
                {ComUtils.tr('how_to_use')}
            </a>
        </div>
        <h2 class="font-bold" classList={{ 'text-[#a72b04]': !isDev() }}>
            <button class="btn text-xs" onclick={openExtensionPage}>
                {ComUtils.tr('need_dev_mode')}
            </button>
        </h2>
        <p class="text-[#999] mt-3 text-xs">
            {ComUtils.tr('need_dev_mode_desc')}
        </p>
    </>

    return <div class="page p-4 w-[15rem] max-h-[20rem] overflow-hidden">
        <Show when={isDev()} fallback={DevWarn}>
            <Show when={errMsg()}>
                <h3 class=" text-center text-[#e63e32]">
                    {errMsg()}
                </h3>
            </Show>
            <div class="flex flex-col max-h-[15rem] overflow-y-auto">
                <For each={projects()}>
                    {
                        project => <button class="flex items-center gap-2 py-1 px-2 text-gray-400 hover:bg-[#303030] hover:text-white" title={ComUtils.tr('project_type_' + (project.type || 'content'))} onclick={() => runScript(project)}>
                            <span class=" text-ellipsis overflow-hidden whitespace-nowrap">
                                {project.name}
                            </span>
                        </button>
                    }
                </For>
            </div>
            <button class="btn mt-4 w-full" onclick={openManager}>
                {ComUtils.tr('manage_project')}
            </button>
        </Show>
    </div>
}