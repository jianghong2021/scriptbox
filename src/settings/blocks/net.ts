import { JavascriptGenerator, javascriptGenerator } from "blockly/javascript";
import { Tanslate } from "./translate";
import * as Blockly from 'blockly/core';
export namespace Network {
    const blocks = [
        {
            "key": "net_request",
            "message0": "%{net_request} \n %{net_method} %1 \n %{net_url} %2 \n %{net_data} %3",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "method",
                    "options": [
                        ["GET", "GET"],
                        ["POST", "POST"],
                        ["PUT", "PUT"],
                        ["DELETE", "DELETE"]
                    ]
                },
                {
                    "type": "input_value",
                    "name": "url",
                    "check": "String"
                },
                {
                    "type": "input_value",
                    "name": "body",
                    "check": "String"
                },
            ],
            "output": "Promise",
            "colour": 360
        },
    ]

    export function init(){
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
            name: Blockly.Msg['network'],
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

    function initGenerator(){
        javascriptGenerator.forBlock['net_request'] = function (block: Blockly.Block, generator: JavascriptGenerator) {
            const method = getValue(block, generator, 'method')?.trim();
            const url = getValue(block, generator, 'url')?.trim();
            const body = getValue(block, generator, 'body')?.trim();
            if (!method || !url) {
                throw new Error(block.id);
            }
            return `fetch(${url}, { method: '${method}', body: ${body} })`;
        }
    }
}