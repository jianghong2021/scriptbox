import { DropboxUtils } from "@/utils/backups/dropbox"
import { ComUtils } from "@/utils/Com"
import { createSignal, For, onMount } from "solid-js"

export default function () {
    const backups = ["dropbox", "local"]
    const [form, setForm] = createSignal<OptionsInfo>({
        backups: {
            enable: false,
            type: "dropbox"
        }
    })
    const setFormValue = (k: string, val: any) => {
        const obj = { ...form() }
        Reflect.set(obj, k, val)
        setForm(obj)
    }

    const auth = async () => {
        DropboxUtils.auth()
    }

    const loadData = async ()=>{
        DropboxUtils.getFiles()
    }

    onMount(() => {
        loadData()
    })
    return <div class="px-5 py-5 max-w-4xl mx-auto">
        <div>
            <h4 class="flex items-center justify-between gap-2">
                <span>
                    backups
                </span>
                <select value={form().backups.type} onchange={(e) => setFormValue('backups.type', e.target.value as any)}>
                    <For each={backups}>
                        {
                            val => <option value={val}>
                                {ComUtils.tr(val)}
                            </option>
                        }
                    </For>
                </select>
            </h4>
            <button onclick={auth}>auth</button>
        </div>
    </div>
}