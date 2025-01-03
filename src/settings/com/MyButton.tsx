import { ComUtils } from "@/utils/Com"

interface Props {
    onclick?: () => void
    text: string
    loading?: () => boolean
    class?: string
}

const loadingIcon = ComUtils.getResourceUrl('/icons/loading.svg')
export default function (props: Props) {

    return <button class={`btn flex items-center justify-center gap-1 ${props.class}`} classList={{ 'btn-disabled': props.loading?.() }} disabled={props.loading?.()} onclick={props.onclick}>
        <span>
            {props.text}
        </span>
        <img class="w-6 h-6" src={loadingIcon} alt="loading" style={{ 'display': props.loading?.() ? 'block' : 'none' }} />
    </button>
}