export default [
    {
        "key": "colour_picker",
        "message0": "%1",
        "args0": [
            {
                "type": "field_colour",
                "name": "COLOUR",
                "colour": "#ff0000"
            }
        ],
        "output": "Colour",
        "helpUrl": "%{BKY_COLOUR_PICKER_HELPURL}",
        "style": "colour_blocks",
        "tooltip": "%{BKY_COLOUR_PICKER_TOOLTIP}",
        "extensions": [
            "parent_tooltip_when_inline"
        ]
    },
    {
        "key": "colour_random",
        "message0": "%{BKY_COLOUR_RANDOM_TITLE}",
        "output": "Colour",
        "style": "colour_blocks",
        "tooltip": "%{BKY_COLOUR_RANDOM_TOOLTIP}"
    }
]