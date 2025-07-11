import { hoverTooltip } from "@codemirror/view"
import jsRuntime from './js-runtime.json'
import dogRuntim from './dog-runtime.json'
import gmRuntim from './gm-runtime.json'

const completionsData = [...jsRuntime,...dogRuntim,...gmRuntim]

// 建立 label -> info 的映射
const infoMap = new Map(completionsData.map(item => [item.label, item.info]))

// 创建悬浮提示扩展
export const jsHoverTooltip = hoverTooltip((view, pos) => {
  const word = view.state.wordAt(pos)
  if (!word) return null

  const text = view.state.doc.sliceString(word.from, word.to)
  const info = infoMap.get(text)

  if (info) {
    return {
      pos: word.from,
      end: word.to,
      above: true,
      create() {
        const dom = document.createElement("div")
        dom.textContent = info
        dom.style.padding = "4px 8px"
        dom.style.background = "#242424"
        dom.style.border = "1px solid #ccc"
        dom.style.borderRadius = "4px"
        dom.style.fontSize = "12px"
        dom.style.color = '#ffffff'
        return { dom }
      }
    }
  }

  return null
})
