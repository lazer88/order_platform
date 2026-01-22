import { ICapions } from "./interface";

// 根据最后一级值查找完整路径
export const findPathByValue = (options: ICapions[], targetValue: any, path: any = []): any => {
    for (let option of options) {
        if (option?.id === targetValue) {
            return [...path, option?.id];
        }
        if (option?.children) {
            const found = findPathByValue(option?.children, targetValue, [...path, option?.id]);
            if (found) return found;
        }
    }
    return null;
};

// 根据最后一级值查找完整路径
export const findPathByName = (tree: ICapions[], targetName: string) => {
    let deepestPath: number[] = [];
    let maxDepth = -1;

    const dfs = (node: ICapions, path: number[]) =>  {
        if (!node) return;

        // 将当前节点ID加入路径
        path.push(Number(node?.id));

        // 如果找到目标节点，记录路径深度
        if (node?.name === targetName) {
            const currentDepth = path.length;
            if (currentDepth > maxDepth) {
                maxDepth = currentDepth;
                deepestPath = [...path]; // 保存当前路径的副本
            }
        }

        // 递归搜索子节点（无论是否匹配都继续搜索）
        if (node?.children && node?.children.length > 0) {
            for (let child of node?.children) {
                dfs(child, path);
            }
        }

        // 回溯
        path.pop();
    }

    // 遍历每棵树
    for (let node of tree) {
        dfs(node, []);
    }

    return deepestPath;
}