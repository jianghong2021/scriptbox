import * as Blockly from 'blockly/core';
import { JavascriptGenerator } from 'blockly/javascript';

export function getValue(block: Blockly.Block, generator: JavascriptGenerator, name: string) {
    let val: string | undefined = undefined
    try {
        val = generator.statementToCode(block, name).trim();
    } catch (error) {
        try {
            val = generator.valueToCode(block, name, 0).trim();
        } catch (error) {
            try {
                val = block.getFieldValue(name);
            } catch (error) {
                val = undefined
            }
        }
    }
    return val
}