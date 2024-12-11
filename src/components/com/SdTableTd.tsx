interface Props{
    name: string
    children: any
}
export default function(props: Props){

    return <>
    {props.children}
    </>
}