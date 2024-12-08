import PageTab from "./PageTab"
export default function (props: any) {

    return <div class="page w-full h-screen">
        <h3 class="text-xl font-bold mb-2 pt-2 px-5">Script Dog</h3>
        <PageTab />
        <div class="content">
            {props.children}
        </div>
    </div>
}