type BlocklyGenreator = (block: Blockly.Block, generator: JavascriptGenerator) => string

interface BlocklyPlugin {
    name: string
    colour: string|number
    blocks: any[]
    grenrators: { [key: string]: BlocklyGenreator }
}