export default [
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
        "output": "",
        "colour": 360
    },
]