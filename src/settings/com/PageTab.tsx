import { For } from "solid-js"
import { menus } from "../config/menus"
import { useNavigate } from "@solidjs/router";
import { currPath, setCurrPath, title } from "@/store/tabs";
export default function () {

    const navigate = useNavigate()
    const goPath = (path: string) => {
        setCurrPath(path)
        navigate(path)
    }
    return <nav class="grid grid-cols-3 px-5">
        <div>
            <For each={menus}>
                {
                    m => <button onclick={() => goPath(m.path)}>
                        <span class="tab-item" classList={{ 'tab-item-active': currPath() == m.path }}>
                            {m.title}
                        </span>
                    </button>
                }
            </For>
        </div>
        <div class="flex items-center justify-center ">
            <span class="font-bold text-[#607D8B] whitespace-nowrap overflow-hidden text-ellipsis">
                {title()}
            </span>
        </div>
        <div>

        </div>
    </nav>
}