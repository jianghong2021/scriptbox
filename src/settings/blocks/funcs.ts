import { JavascriptGenerator, javascriptGenerator } from "blockly/javascript";
import { Tanslate } from "./translate";
import * as Blockly from 'blockly/core';
export namespace Funcs {
    const blocks = [
        {
            "key": "async_func",
            "message0": "%{async_func} %1 %{func_is_async} %2 %{func_args} %3",
            "args0": [
                {
                    "type": "field_input",
                    "name": "name",
                    "text": "my-func"
                },
                {
                    "type": "field_checkbox",
                    "name": "isAsync",
                    "checked": true
                },
                {
                    "type": "input_value",
                    "name": "args",
                    "check": "String"
                },
            ],
            "message1": "%{func_body} %1",
            "args1": [
                {
                    'type': 'input_statement',
                    'name': 'body0',
                },
            ],
            "nextStatement": null,
            "previousStatement": null,
            "colour": 260
        },
        {
            "key": "func_return",
            "message0": "%{func_return} %1",
            "args0": [
                {
                    "type": "input_value",
                    "name": "args",
                    "check": "String"
                },
            ],
            "nextStatement": null,
            "previousStatement": null,
            "colour": 260
        },
    ]

    export function init() {
        initGenerator()
        Tanslate.tr(blocks).forEach((item: any) => {
            Blockly.Blocks[item.key] = {
                init: function (this: any) {
                    this.jsonInit(item);
                }
            }
        })
    }

    export function getTools() {
        const netBlocks = {
            kind: 'category',
            name: Blockly.Msg['procedures'],
            contents: [] as any[]
        }
        blocks.forEach((item: any) => {
            netBlocks.contents.push({
                kind: 'block',
                type: item.key
            })
        })

        return netBlocks
    }

    function getValue(block: Blockly.Block, generator: JavascriptGenerator, name: string) {
        let val: string | undefined = undefined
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
        javascriptGenerator.forBlock['func_return'] = function (block: Blockly.Block, generator: JavascriptGenerator) {
            const args = getValue(block, generator, 'args');
            if (args) {
                return `return ${args};`;
            }
            return `return;`;
        }
        javascriptGenerator.forBlock['async_func'] = function (block: Blockly.Block, generator: JavascriptGenerator) {
            const name = block.getFieldValue('name');
            const isAsync = block.getFieldValue('isAsync');
            let body = block.getInputTargetBlock('body0');
            let lines = ''
            if (body) {
                const line = generator.blockToCode(body)
                lines = (typeof line === 'string' ? line : line.join('\n'))
            }
            return `${isAsync ? 'async ' : ''} function ${name}(){\n${lines}\n}`;
        }
    }
}