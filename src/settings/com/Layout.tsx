import { ComUtils } from "@/utils/Com"
import PageTab from "./PageTab"
import { createSignal } from "solid-js"
export default function (props: any) {
    const [version, setVersion] = createSignal('0.0.1')
    ComUtils.callChromeMethod<string>('version',{}).then((res) => setVersion(res))
    return <div class="page w-full h-screen">
        <h3 class=" font-bold mb-2 pt-2 px-5 flex items-center justify-end gap-2">
            <img class="w-6 h-6" src={ComUtils.getResourceUrl('/logo.png')} alt="logo" />
            <span>
            {ComUtils.tr('app_name')} v{version()}
            </span>
        </h3>
        <PageTab />
        <div class="content">
            {props.children}
        </div>
    </div>
}