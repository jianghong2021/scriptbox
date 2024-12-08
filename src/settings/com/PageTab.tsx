import { For } from "solid-js"
import { menus } from "../config/menus"
import { useNavigate } from "@solidjs/router";
import { currPath, setCurrPath } from "@/store/tabs";
export default function () {
    
    const navigate = useNavigate()
    const goPath = (path: string) => {
        setCurrPath(path)
        navigate(path)
    }
    return <nav class="flex items-center px-5">
        <For each={menus}>
            {
                m => <button onclick={() => goPath(m.path)}>
                    <span class="tab-item" classList={{ 'tab-item-active': currPath() == m.path}}>
                        {m.title}
                    </span>
                </button>
            }
        </For>
    </nav>
}