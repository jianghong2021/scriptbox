import { Router } from "@solidjs/router";
import { routes } from "../router/settings";

export default function () {

    return <div class=" w-full h-screen">
        <Router base="/settings">
            {routes}
        </Router >
    </div>
}