export default [
    {
        "key": "element_style",
        "message0": "%{element_style} %1",
        "args0": [
            {
                "type": "field_dropdown",
                "name": "value",
                "options": [
                    [
                        "%{element_background}",
                        "background"
                    ],
                    [
                        "%{element_color}",
                        "color"
                    ],
                    [
                        "%{element_font_family}",
                        "font-family"
                    ],
                    [
                        "%{element_font_size}",
                        "font-size"
                    ],
                    [
                        "%{element_font_weight}",
                        "font-weight"
                    ],
                    [
                        "%{element_display}",
                        "display"
                    ],
                    [
                        "%{element_position}",
                        "position"
                    ],
                    [
                        "%{element_width}",
                        "width"
                    ],
                    [
                        "%{element_height}",
                        "height"
                    ],
                    [
                        "%{element_border}",
                        "border"
                    ],
                    [
                        "%{element_border}",
                        "border-radius"
                    ],
                    [
                        "%{element_padding}",
                        "padding"
                    ],
                    [
                        "%{element_margin}",
                        "margin"
                    ],
                    [
                        "%{element_z_index}",
                        "z-index"
                    ]
                ]
            }
        ],
        "output": "element_style",
        "colour": 110,
        "tooltip": "%{element_style}",
    },
    {
        "key": "element_attribute",
        "message0": "%{element_attribute} %1",
        "args0": [
            {
                "type": "field_dropdown",
                "name": "value",
                "options": [
                    [
                        "ID",
                        "id"
                    ],
                    [
                        "%{element_class}",
                        "class"
                    ],
                    [
                        "%{element_title}",
                        "title"
                    ],
                    [
                        "%{element_src}",
                        "src"
                    ],
                    [
                        "%{element_href}",
                        "href"
                    ],
                    [
                        "%{element_width}",
                        "width"
                    ],
                    [
                        "%{element_height}",
                        "height"
                    ],
                    [
                        "%{element_disabled}",
                        "disabled"
                    ],
                    [
                        "%{element_value}",
                        "value"
                    ],
                    [
                        "%{element_checked}",
                        "checked"
                    ],
                    [
                        "%{element_style}",
                        "style"
                    ]
                ]
            }
        ],
        "output": "element_attribute",
        "colour": 180,
        "tooltip": "%{element_attribute}"
    },
    {
        "key": "element_selector",
        "message0": "%{element_selector}\n %{methods} %1 \n %2 = %3",
        "args0": [
            {
                "type": "field_dropdown",
                "name": "type",
                "options": [
                    [
                        "属性",
                        "attribute"
                    ],
                    [
                        "css",
                        "css"
                    ]
                ]
            },
            {
                "type": "input_value",
                "name": "attribute",
                "check": ["element_attribute","String"]
            },
            {
                "type": "input_value",
                "name": "value",
                "check": ["String","Number"]
            }
        ],
        "output": "element_selector",
        "colour": 10
    },
    {
        "key": "get_element",
        "message0": "%{get_element} %1",
        "args0": [
            {
                "type": "input_value",
                "name": "condition",
                "check": "element_selector"
            }
        ],
        "output": "element",
        "colour": 260
    },
    {
        "key": "set_element",
        "message0": "%{set_element} %1 %{attribute} %2 %{to} %3",
        "args0": [
            {
                "type": "input_value",
                "name": "element",
                "check": "element"
            },
            {
                "type": "input_value",
                "name": "attribute",
                "check": [
                    "element_attribute",
                    "element_style"
                ]
            },
            {
                "type": "input_value",
                "name": "value"
            }
        ],
        "colour": 360,
        "attributes": ""
    },
    {
        "key": "element_type",
        "message0": "%{element_type} %1",
        "args0": [
            {
                "type": "field_dropdown",
                "name": "value",
                "options": [
                    ["%{element_div}", "div"],
                    ["%{element_span}", "span"],
                    ["%{element_p}", "p"],
                    ["%{element_h1}", "h1"],
                    ["%{element_h2}", "h2"],
                    ["%{element_h3}", "h3"],
                    ["%{element_h4}", "h4"],
                    ["%{element_h5}", "h5"],
                    ["%{element_h6}", "h6"],
                    ["%{element_a}", "a"],
                    ["%{element_img}", "img"],
                    ["%{element_input}", "input"],
                    ["%{element_button}", "button"],
                    ["%{element_textarea}", "textarea"],
                    ["%{element_select}", "select"],
                    ["%{element_option}", "option"],
                    ["%{element_table}", "table"],
                    ["%{element_tr}", "tr"],
                    ["%{element_td}", "td"],
                    ["%{element_th}", "th"],
                ]
            }
        ],
        "output": "element_type",
        "colour": 100
    },
    {
        "key": "remove_element",
        "message0": "%{remove_element} %1",
        "args0": [
            {
                "type": "input_value",
                "name": "value",
                "check": "element"
            }
        ],
        "colour": 360
    },
    {
        "key": "new_element",
        "message0": "%{new_element} %1",
        "args0": [
            {
                "type": "input_value",
                "name": "value",
                "check": "element_type"
            }
        ],
        "output": "element",
        "colour": 220
    },
    {
        "key": "insert_element",
        "message0": "%{insert_element} \n %{father_element} %1 %{child_element} %2",
        "args0": [
            {
                "type": "input_value",
                "name": "value",
                "check": "element"
            },
            {
                "type": "input_value",
                "name": "value",
                "check": "element"
            }
        ],
        "output": "element",
        "colour": 60
    },
]