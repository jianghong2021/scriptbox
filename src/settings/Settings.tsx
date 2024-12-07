import { MemoryRouter } from "@solidjs/router";
import { routes } from "../router/settings";
import Layout from "./com/Layout";

export default function () {
    
    return <MemoryRouter root={Layout}>
        {routes}
    </MemoryRouter >
}