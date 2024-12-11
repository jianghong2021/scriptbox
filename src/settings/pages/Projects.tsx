import Popup from "@/components/com/Popup"
import SdTable from "@/components/com/SdTable"
import SdTableTd from "@/components/com/SdTableTd"
import { ProjectService } from "@/service/projects-api"
import { setCurrPath } from "@/store/tabs"
import { ComUtils } from "@/utils/Com"
import { MessageBox } from "@/utils/messagebox"
import { useNavigate } from "@solidjs/router"
import { createSignal, onMount } from "solid-js"

const delIcon = ComUtils.getResourceUrl('/icons/delete.svg')
const editIcon = ComUtils.getResourceUrl('/icons/edit.svg')
const objIcon = ComUtils.getResourceUrl('/icons/obj.svg')
const newIcon = ComUtils.getResourceUrl('/icons/new.svg')
export default function () {
    const [projects, setProjects] = createSignal<ProjectItem[]>([])
    const [page, _setPage] = createSignal<Page>({ page: 0, totalPages: 0 })
    const [popup, setPopup] = createSignal(false)
    const [form, setForm] = createSignal<ProjectItem>({
        id: 0,
        name: "untitled",
        matches: ['*://*/*'],
        code: "console.log('hello script')",
        installTime: Date.now(),
        author: "local user",
        version: "1.0.0",
        enabled: true,
        source: ""
    })

    const navigate = useNavigate()

    const setFormValue = (k: string, val: any) => {
        const obj = { ...form() }
        Reflect.set(obj, k, val)
        setForm(obj)
    }

    const loadData = async () => {
        const data = await ProjectService.list()
        setProjects(data)
    }

    const closePopup = () => {
        setForm({
            id: 0,
            name: "untitled",
            matches: ['*://*/*'],
            code: "console.log('hello script')",
            source: "",
            installTime: Date.now(),
            author: "local user",
            version: "1.0.0",
            enabled: true
        })
        setPopup(false)
    }

    const newPopup = () => {
        setPopup(true)
    }

    const editPopup = (item: ProjectItem) => {
        setForm({ ...item })
        setPopup(true)
    }

    const deleteData = async (item: ProjectItem) => {
        const ar = projects().filter(i => i.id !== item.id)
        setProjects(ar)
        await ProjectService.remove(item.id)
        closePopup()
    }

    const goEditor = (item: ProjectItem) => {
        setCurrPath('/editor')
        navigate(`/editor?id=${item.id}`)
    }

    const saveData = async () => {
        const data = { ...form() }
        const ar = [...projects()]
        const index = projects().findIndex(i => i.id === data.id)
        if (index > -1) {
            ar[index] = data
        } else {
            ar.push(data)
        }

        try {
            setProjects(ar)
            await ProjectService.saveAll(ar)
            closePopup()

            await ComUtils.callChromeMethod('registScripts', {})
            MessageBox.success('保存成功')
        } catch (error) {
            console.log(error)
            MessageBox.error('保存失败')
        }
    }

    onMount(() => {
        loadData()
    })
    return <div class="px-5 pb-5">
        <div class="flex justify-end items-center gap-6 py-4">
            <button onclick={newPopup}>
                <img class='w-6 h-6' src={newIcon} alt="newIcon" />
            </button>
        </div>
        <SdTable hideFields={['code', 'source']} slots={{}} oprationIcons={[delIcon, editIcon, objIcon]} items={projects} page={page} editItem={editPopup} deleteItem={deleteData} detail={goEditor}/>
        <Popup title={form().id ? "Edit Project" : "New Project"} show={popup} close={closePopup} ok={saveData}>
            <div class="flex flex-col gap-2">
                <div>
                    <p class="text-[#999]">
                        name
                    </p>
                    <input class="w-full" type="text" value={form().name} onchange={(e) => setFormValue('name', e.target.value)} />
                </div>
                <div>
                    <p class="text-[#999]">
                        matches
                    </p>
                    <textarea class="w-full" rows={4} value={form().matches.join('\n')} onchange={(e) => setFormValue('matches', e.target.value.split('\n'))} />
                </div>
                <div>
                    <p class="text-[#999]">
                        version
                    </p>
                    <input class="w-full" type="text" value={form().version} onchange={(e) => setFormValue('version', e.target.value)} />
                </div>
                <div class="flex gap-4">
                    <span class="text-[#999]">
                        disabled
                    </span>
                    <input type="checkbox" checked={form().enabled} onchange={(e) => setFormValue('enabled', e.target.checked)} />
                </div>
            </div>
        </Popup>
    </div>
}