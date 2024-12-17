import { JavascriptGenerator, javascriptGenerator } from "blockly/javascript";
import { Tanslate } from "./translate";
import * as Blockly from 'blockly/core';
export namespace Network {
    const blocks = [
        {
            "key": "net_request",
            "message0": "%{use} %1 %{from} %2 %{net_request} %{net_request_and} %{net_request_with} %3 %{net_request_and} %{return} %4",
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
                {
                    "type": "field_dropdown",
                    "name": "responseType",
                    "options": [
                        ["%{string}", "string"],
                        ["Blob", "blob"],
                        ["%{json}", "json"],
                        ["%{byte}", "arraybuffer"],
                    ]
                },
            ],
            "output": "Promise",
            "inputsInline": true,
            "nextStatement": null,
            "previousStatement": null,
            "tooltip": "%{net_request_tips}",
            "colour": 360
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
        javascriptGenerator.forBlock['net_request'] = function (block: Blockly.Block, generator: JavascriptGenerator) {
            const method = block.getFieldValue('method')
            const responseType = block.getFieldValue('responseType')
            const url = getValue(block, generator, 'url')?.trim();
            const body = getValue(block, generator, 'body')?.trim();
            if (!url) {
                throw new Error(block.id);
            }
            return `GM.xmlHttpRequest({url:"${url}",  method: '${method}', body: ${body || undefined},responseType:'${responseType}' })`;
        }
    }
}