import { MemoryRouter } from "@solidjs/router";
import { routes } from "../router/settings";
import Layout from "./com/Layout";
import '@/assets/css/settings.css'
import { ComUtils } from "@/utils/Com";
import { Backups } from "@/utils/backups";

export default function () {
    Backups.init('dropbox')
    ComUtils.callChromeMethod('setSettingTab',{})
    return <MemoryRouter root={Layout}>
        {routes}
    </MemoryRouter >
}