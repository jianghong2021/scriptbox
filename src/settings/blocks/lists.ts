import { JavascriptGenerator, javascriptGenerator } from "blockly/javascript";
import { Tanslate } from "./translate";
import * as Blockly from 'blockly/core';

/**
  列表扩充
**/
export namespace Lists {
    const blocks = [
        {
            "key": "list_custom",
            "message0": "%{list_custom} \n %1 %2",
            "args0": [
                {
                    "type": "input_value",
                    "name": "value_0"
                },
                {
                    "type": "input_value",
                    "name": "value_1"
                }
            ],
            "output": "Array",
            "colour": 240
        },
        {
            "key": "list_merge",
            "message0": "%{list_merge} %1 %{list_separator} %2",
            "args0": [
                {
                    "type": "input_value",
                    "name": "list",
                    "check": "Array"
                },
                {
                    "type": "input_value",
                    "name": "separator",
                    "check": "String"
                }
            ],
            "output": "String",
            "colour": 240
        },
        {
            "key": "get_list_length",
            "message0": "%{get} %1 %{size}",
            "args0": [
                {
                    "type": "input_value",
                    "name": "value",
                    "check": "Array"
                }
            ],
            "output": "Array",
            "colour": 240
        },
    ]
    export function init() {
        initGenerator()
        Tanslate.tr(blocks).forEach((item: any) => {
            Blockly.Blocks[item.key] = {
                init: function (this: Blockly.Block) {
                    this.jsonInit(item);
                    if(item.key === 'list_custom') {
                        this.setOnChange((changeEvent) => {

                            if (changeEvent.type !== 'selected') {
                                return
                            }
                            if (needAdd(this)) {
                                this.appendValueInput('value_' + this.getChildren(false).length);
                            }
                        })
                    }
                }
            }
        })
    }

    export function getTools() {
        const colorsBlocks = {
            kind: 'category',
            name: Blockly.Msg['lists'],
            contents: [] as any[]
        }
        blocks.forEach((item: any) => {
            colorsBlocks.contents.push({
                kind: 'block',
                type: item.key
            })
        })

        return colorsBlocks
    }
    const addSate = {
        last: 0
    }
    function needAdd(block: Blockly.Block) {
        const now = Date.now()
        if (addSate.last > 0 && now < addSate.last) {
            return false
        }
        const xy = block.getRelativeToSurfaceXY()
        if (xy.x < 40) {
            return false
        }
        addSate.last = now + 1000
        const ar = block.getChildren(false)
        const size = block.inputList.length
        return ar.length + 1 === size
    }
    
    function getValue(block: Blockly.Block, generator: JavascriptGenerator, name: string) {
        let val: string|undefined = undefined
        try {
            val = generator.statementToCode(block, name).trim();
        } catch (error) {
            try {
                val = generator.valueToCode(block, name, 0);
            } catch (error) {
                val = undefined
            }
        }
        return val
    }
    function initGenerator() {
        javascriptGenerator.forBlock['list_custom'] = function (block: Blockly.Block, generator: JavascriptGenerator) {
            const size = block.inputList.length
            const temp = []
            for (let i = 0; i < size; i++) {
                temp[i] = getValue(block, generator, 'value_' + i);
            }
            return `[${temp.join(',')}]`;
        }

        javascriptGenerator.forBlock['list_merge'] = function (block: Blockly.Block, generator: JavascriptGenerator) {
            const list = getValue(block, generator, 'list')?.trim();
            const separator = getValue(block, generator, 'separator')?.trim();
            return `${list}.join(${separator})`;
        }

        javascriptGenerator.forBlock['get_list_length'] = function (block: Blockly.Block, generator: JavascriptGenerator) {
            const list = getValue(block, generator, 'value')?.trim()
            return `${list}.length`;
        }
    }
}
