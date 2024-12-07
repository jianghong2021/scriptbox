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
    return <nav class="flex items-center gap-1">
        <For each={menus}>
            {
                m => <button onclick={() => goPath(m.path)}>
                    <span class="block px-2 py-1 border border-[#45455e]" classList={{ 'bg-[#181818]': currPath() == m.path,'text-[#adadad]': currPath() != m.path }}>
                        {m.title}
                    </span>
                </button>
            }
        </For>
    </nav>
}