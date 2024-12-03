import { RouteDefinition } from "@solidjs/router";
import { lazy } from "solid-js";
import Home from "../settings/pages/Home";

export const routes: RouteDefinition[] = [
    {
        path: "/",
        component: () => <Home />,
    },
    {
        path: "/projects",
        component: lazy(() => import("../settings/pages/Projects")),
    },
    {
        path: "/scripts",
        component: lazy(() => import("../settings/pages/Scripts")),
    },
    {
        path: "/editor",
        component: lazy(() => import("../settings/pages/Editor")),
    },
    {
        path: '*404',
        component: lazy(() => import("../settings/pages/NotFound")),
    }
]