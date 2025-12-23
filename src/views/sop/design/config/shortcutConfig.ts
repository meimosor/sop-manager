/**
 * 快捷键配置
 * @description 注册画布快捷键
 */
import type { Graph } from '@antv/x6';

/** 注册快捷键 */
export function registerShortcuts(graph: Graph) {
  // 复制
  graph.bindKey(['ctrl+c', 'meta+c'], () => {
    const cells = graph.getSelectedCells();
    if (cells.length) {
      graph.copy(cells);
    }
    return false;
  });

  // 粘贴
  graph.bindKey(['ctrl+v', 'meta+v'], () => {
    if (!graph.isClipboardEmpty()) {
      const cells = graph.paste({ offset: 32 });
      graph.cleanSelection();
      graph.select(cells);
    }
    return false;
  });

  // 剪切
  graph.bindKey(['ctrl+x', 'meta+x'], () => {
    const cells = graph.getSelectedCells();
    if (cells.length) {
      graph.cut(cells);
    }
    return false;
  });

  // 撤销
  graph.bindKey(['ctrl+z', 'meta+z'], () => {
    if (graph.canUndo()) {
      graph.undo();
    }
    return false;
  });

  // 重做
  graph.bindKey(['ctrl+y', 'meta+y', 'ctrl+shift+z', 'meta+shift+z'], () => {
    if (graph.canRedo()) {
      graph.redo();
    }
    return false;
  });

  // 删除
  graph.bindKey(['delete', 'backspace'], () => {
    const cells = graph.getSelectedCells();
    if (cells.length) {
      graph.removeCells(cells);
    }
    return false;
  });

  // 全选
  graph.bindKey(['ctrl+a', 'meta+a'], () => {
    const nodes = graph.getNodes();
    if (nodes.length) {
      graph.select(nodes);
    }
    return false;
  });

  // 保存
  graph.bindKey(['ctrl+s', 'meta+s'], () => {
    graph.trigger('graph:save');
    return false;
  });

  // 放大
  graph.bindKey(['ctrl+=', 'meta+=', 'ctrl+plus', 'meta+plus'], () => {
    graph.zoom(0.1);
    return false;
  });

  // 缩小
  graph.bindKey(['ctrl+-', 'meta+-', 'ctrl+minus', 'meta+minus'], () => {
    graph.zoom(-0.1);
    return false;
  });

  // 适应画布
  graph.bindKey(['ctrl+0', 'meta+0'], () => {
    graph.zoomToFit({ padding: 20 });
    return false;
  });

  // ESC取消选择
  graph.bindKey('escape', () => {
    graph.cleanSelection();
    return false;
  });
}
