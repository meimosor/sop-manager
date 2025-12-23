/**
 * SOP模块树形数据工具函数
 */

/**
 * 转换树形数据为选项格式（用于NTreeSelect）
 * @param list 原始树形数据
 * @returns 转换后的选项数组
 */
export function transformTreeOptions(list: any[]): any[] {
  return list.map(item => ({
    key: item.id,
    label: item.name,
    value: item.id,
    children: item.children ? transformTreeOptions(item.children) : undefined
  }));
}

/**
 * 转换树形数据为下拉选项格式（用于NSelect）
 * @param list 原始树形数据
 * @returns 转换后的选项数组
 */
export function transformSelectOptions(list: any[]): any[] {
  return list.map(item => ({
    value: item.id,
    label: item.name,
    children: item.children ? transformSelectOptions(item.children) : undefined
  }));
}

/**
 * 扁平化树形数据
 * @param list 树形数据
 * @returns 扁平化后的数组
 */
export function flattenTree<T extends { children?: T[] }>(list: T[]): T[] {
  const result: T[] = [];
  const traverse = (items: T[]) => {
    for (const item of items) {
      result.push(item);
      if (item.children?.length) {
        traverse(item.children);
      }
    }
  };
  traverse(list);
  return result;
}

/**
 * 根据ID在树中查找节点
 * @param list 树形数据
 * @param id 目标ID
 * @param idKey ID字段名
 * @returns 找到的节点或undefined
 */
export function findTreeNode<T extends Record<string, any>>(
  list: T[],
  id: any,
  idKey = 'id'
): T | undefined {
  for (const item of list) {
    if (item[idKey] === id) {
      return item;
    }
    if (item.children?.length) {
      const found = findTreeNode(item.children, id, idKey);
      if (found) return found as T;
    }
  }
  return undefined;
}
