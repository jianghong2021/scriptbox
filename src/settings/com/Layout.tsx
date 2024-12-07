import PageTab from "./PageTab"
export default function (props: any) {

    return <div class="page w-full h-screen p-5">
        <h3>settings</h3>
        <PageTab />
        <div class="content">
            {props.children}
        </div>
    </div>
}