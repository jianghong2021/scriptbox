import { MemoryRouter } from "@solidjs/router";
import { routes } from "../router/settings";
import Layout from "./com/Layout";
import '@/assets/css/settings.css'
import { ComUtils } from "@/utils/Com";
import { DropboxUtils } from "@/utils/backups/dropbox";
export default function () {
    DropboxUtils.init()
    ComUtils.callChromeMethod('setSettingTab',{})
    return <MemoryRouter root={Layout}>
        {routes}
    </MemoryRouter >
}