import { ProjectService } from "@/service/projects-api"
import { ComUtils } from "@/utils/Com"
import { createSignal, For, onMount, Show } from "solid-js"
import '@/assets/css/win-popup.css'

export default function Popup() {
    const [projects, setProjects] = createSignal<ProjectItem[]>([])
    const [errMsg, setErrMsg] = createSignal('')
    const loadData = async () => {
        const data = await ProjectService.list()
        setProjects(data.filter(i => i.type !== 'content' && i.type))
    }

    const runScript = async (item: ProjectItem) => {
        if (item.type === 'content') {
            return;
        }
        try {
            await ComUtils.callChromeMethod('runScript', { id: item.id })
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

    onMount(() => {
        ComUtils.callChromeMethod('initPopup', undefined)
        loadData()
    })

    return <div class="page p-4 w-[15rem] max-h-[20rem] overflow-hidden">
        <Show when={errMsg()}>
            <h3 class=" text-center text-[#e63e32]">
                {errMsg()}
            </h3>
        </Show>
        <div class="flex flex-col max-h-[15rem] overflow-y-auto">
            <For each={projects()}>
                {
                    project => <button class="flex items-center gap-2 py-2 p-1 hover:bg-[#303030]" onclick={() => runScript(project)}>
                        <span class="whitespace-normal text-[#e6ad32] font-bold text-xs">
                            {ComUtils.tr('project_type_' + (project.type || 'content'))}
                        </span>
                        <span class=" text-ellipsis overflow-hidden">
                            {project.name}
                        </span>
                    </button>
                }
            </For>
        </div>
        <button class="btn mt-4 w-full" onclick={openManager}>
            {ComUtils.tr('manage_project')}
        </button>
    </div>
}