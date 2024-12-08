import { MemoryRouter } from "@solidjs/router";
import { routes } from "../router/settings";
import Layout from "./com/Layout";
import '@/assets/css/settings.css'
export default function () {
    
    return <MemoryRouter root={Layout}>
        {routes}
    </MemoryRouter >
}