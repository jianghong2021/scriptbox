import { autocompletion, CompletionContext, Completion } from '@codemirror/autocomplete'
import jsRuntime from './js-runtime.json'
import dogRuntim from './dog-runtime.json'
import gmRuntim from './gm-runtime.json'

const completionsData = [...jsRuntime,...dogRuntim,...gmRuntim]

// 创建自动完成源
function jsGlobalCompletions(context: CompletionContext) {
  let word = context.matchBefore(/\w[\w\d\.]*/)

  if (!word || (word.from == word.to && !context.explicit)) return null

  // 简单前缀过滤
  const lower = word.text.toLowerCase()
  const options: Completion[] = completionsData
    .filter(entry => entry.label.toLowerCase().startsWith(lower))
    .map(entry => ({
      label: entry.label,
      type: entry.type,
      info: entry.info
    }))

  return {
    from: word.from,
    options
  }
}

// 封装为扩展
export const jsAutoCompleteExtension = autocompletion({
  override: [jsGlobalCompletions]
})
