import { ComUtils } from "@/utils/Com"
import PageTab from "./PageTab"
export default function (props: any) {

    return <div class="page w-full h-screen">
        <h3 class=" font-bold mb-2 pt-2 px-5">{ComUtils.tr('app_name')}</h3>
        <PageTab />
        <div class="content">
            {props.children}
        </div>
    </div>
}