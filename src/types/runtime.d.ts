/**
* Dog API
* 将会注册会全局对象Dog.xx,与GM.xx,GM_xx通用
*/
export namespace Dog {
    /**
     * 获取缓存
     * @param key 
     * @param defaultValue 
     */
    export declare function getValue(key: string, defaultValue?: string): string;
    /**
     * 设置缓存，脚本之间相互隔离
     * @param key 
     * @param value 
     */
    export declare function setValue(key: string, value: string | number): Promise<any>;
    /**
     * 删除缓存
     * @param key 
     */
    export declare function deleteValue(key: string): Promise<void>;
    /**
     * 获取缓存列表，以kv对象数组返回
     */
    export declare function listValues(): {
        [k: string]: any;
    };
    /**
     * 获取资源到文本，由项目手动引入
     * @param name 
     */
    export declare function getResourceText(name: string): any;
    /**
     * 获取资源到链接，由项目手动引入
     * @param name 
     */
    export declare function getResourceUrl(name: string): string;
    /**
     * 打开新标签页
     * @param url
     */
    export declare function openInTab(url: string): Promise<string>;
    /**
     * 浏览器系统级通知，慎用
     * @param text 通知内容
     * @param title 标题，可选
     * @param image 图标，可选
     */
    export declare function notification(text: string, title?: string, image?: string): Promise<string>;
    /**
     * 注册上下文菜单
     * @param caption 菜单名称
     * @param commandFunc 点击回调
     */
    export declare function registerMenuCommand(caption: string, commandFunc: () => void): string;
    /**
     * 取消注册上下文菜单
     * @param id 
     */
    export declare function unregisterMenuCommand(id: string): void;
    export declare function setClipboard(text: string): Promise<string>;
    /**
     * 跨CSP网络请求
     * @param details 
     * {
        method,
        data 数据参数:FormData,json,kv对象
        headers kv对象
        responseType 返回类型 (string|arraybuff)
        url,
        onerror,
        onload 完成回调
        }
     */
    export declare function httpRequest(details: any): Promise<any>;
    /**
     * 向当前页面注入css
     * @param css css代码
     */
    export declare function addStyle(css: string): HTMLStyleElement;
    /**
     * 跨csp添加元素，包含script
     * @param tag 标签名
     * @param attributes 属性对象k,v
     */
    export declare function addElement(tag: string, attributes: any): HTMLElement;
    /**
     * 浏览器下载文件
     * @param urlOrOptions 下载地址或下载选项
     * @param filename 文件名，第一个参数为链接是有效
     */
    export declare function download(urlOrOptions: string | {
        [k: string]: any;
    }, filename?: string): Promise<void>;
    /**
     * 浏览器打包文件zip并下载
     * @param ar 资源列表,资源对象{url,name,type},type='image'|'other'
     */
    export declare function downloadAll(ar: ResourceInfo[]): Promise<void>;
    export declare function hexToRgb(hex: string): {
        r: number;
        g: number;
        b: number;
        a: number;
    };
    export declare function parseRgba(rgba: string): {
        r: number;
        g: number;
        b: number;
        a: number;
    };
    /**
     * 打开文件选择框，成功返回文件或内容字符
     * @param text 是否返回字符
     */
    export declare function openFile(text?: boolean): Promise<File|string>;
    /**
     * 加载图片，返回image对象
     * @param url 
     */
    export declare function loadImage(url: string): Promise<HTMLImageElement>;
    /**
     * 读取文件
     * @param file 
     * @param type 返回类型：arraybuffer|text|base64
     */
    export declare function readFile(file: File, type?: string): Promise<any>;
    /**
     * 从当前网页查找资源,返回资源列表同批量下载格式一致
     * @param t 资源类型：image,video,audio,canvas
     */
    export declare function findResources(t?: ResourceInfoType): Promise<ResourceInfo[]>;

    /**
     * 为模板注册回调
     * @param funcName 
     * @param function 
     */
    export declare function registerTemplateFunction(funcName: string, func: any):void
}

declare GM = Dog;