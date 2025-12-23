/**
 * 规范检查
 * @description 流程图规范性检查逻辑
 */
import { ref, type Ref } from 'vue';
import type { Graph, Node, Edge } from '@antv/x6';

/** 校验错误 */
export interface ValidationError {
  id: string;
  type: 'error' | 'warning';
  message: string;
  nodeId?: string;
  edgeId?: string;
}

export function useValidation(graph: Ref<Graph | null>) {
  const errors = ref<ValidationError[]>([]);
  const validating = ref(false);

  /** 执行规范检查 */
  const validate = async (): Promise<ValidationError[]> => {
    if (!graph.value) return [];

    validating.value = true;
    errors.value = [];

    try {
      const nodes = graph.value.getNodes();
      const edges = graph.value.getEdges();

      // 1. 检查开始节点
      checkStartNode(nodes);

      // 2. 检查结束节点
      checkEndNode(nodes);

      // 3. 检查活动节点是否有执行角色
      checkActivityRole(nodes);

      // 4. 检查节点连线
      checkNodeConnections(nodes, edges);

      // 5. 检查孤立节点
      checkIsolatedNodes(nodes, edges);

      // 6. 检查决策节点出口
      checkDecisionOutputs(nodes, edges);

      // 7. 检查活动名称
      checkActivityName(nodes);

      return errors.value;
    } finally {
      validating.value = false;
    }
  };

  /** 检查开始节点 */
  const checkStartNode = (nodes: Node[]) => {
    const startNodes = nodes.filter(n => n.shape === 'sop-start');
    if (startNodes.length === 0) {
      errors.value.push({
        id: 'no-start',
        type: 'error',
        message: '流程缺少开始节点'
      });
    } else if (startNodes.length > 1) {
      errors.value.push({
        id: 'multi-start',
        type: 'warning',
        message: '流程存在多个开始节点'
      });
    }
  };

  /** 检查结束节点 */
  const checkEndNode = (nodes: Node[]) => {
    const endNodes = nodes.filter(n => n.shape === 'sop-end');
    if (endNodes.length === 0) {
      errors.value.push({
        id: 'no-end',
        type: 'error',
        message: '流程缺少结束节点'
      });
    }
  };

  /** 检查活动节点是否有执行角色 */
  const checkActivityRole = (nodes: Node[]) => {
    const activityTypes = ['sop-activity', 'sop-decision', 'sop-review'];
    const activityNodes = nodes.filter(n => activityTypes.includes(n.shape));

    activityNodes.forEach(node => {
      const data = node.getData() || {};
      if (!data.roleId) {
        errors.value.push({
          id: `no-role-${node.id}`,
          type: 'warning',
          message: `活动"${data.label || node.id}"未指定执行角色`,
          nodeId: node.id
        });
      }
    });
  };

  /** 检查节点连线 */
  const checkNodeConnections = (nodes: Node[], edges: Edge[]) => {
    const activityTypes = ['sop-activity', 'sop-decision', 'sop-review', 'sop-system'];
    const activityNodes = nodes.filter(n => activityTypes.includes(n.shape));

    activityNodes.forEach(node => {
      const incomingEdges = edges.filter(e => e.getTargetCellId() === node.id);
      const outgoingEdges = edges.filter(e => e.getSourceCellId() === node.id);

      if (incomingEdges.length === 0) {
        const data = node.getData() || {};
        errors.value.push({
          id: `no-incoming-${node.id}`,
          type: 'warning',
          message: `活动"${data.label || node.id}"没有入口连线`,
          nodeId: node.id
        });
      }

      if (outgoingEdges.length === 0) {
        const data = node.getData() || {};
        errors.value.push({
          id: `no-outgoing-${node.id}`,
          type: 'warning',
          message: `活动"${data.label || node.id}"没有出口连线`,
          nodeId: node.id
        });
      }
    });
  };

  /** 检查孤立节点 */
  const checkIsolatedNodes = (nodes: Node[], edges: Edge[]) => {
    const connectedNodeIds = new Set<string>();
    edges.forEach(edge => {
      connectedNodeIds.add(edge.getSourceCellId());
      connectedNodeIds.add(edge.getTargetCellId());
    });

    const excludeTypes = ['sop-swimlane', 'sop-comment', 'sop-text-box'];
    nodes.forEach(node => {
      if (!excludeTypes.includes(node.shape) && !connectedNodeIds.has(node.id)) {
        const data = node.getData() || {};
        errors.value.push({
          id: `isolated-${node.id}`,
          type: 'warning',
          message: `节点"${data.label || node.id}"是孤立的`,
          nodeId: node.id
        });
      }
    });
  };

  /** 检查决策节点出口 */
  const checkDecisionOutputs = (nodes: Node[], edges: Edge[]) => {
    const decisionNodes = nodes.filter(n => n.shape === 'sop-decision');

    decisionNodes.forEach(node => {
      const outgoingEdges = edges.filter(e => e.getSourceCellId() === node.id);
      if (outgoingEdges.length < 2) {
        const data = node.getData() || {};
        errors.value.push({
          id: `decision-output-${node.id}`,
          type: 'warning',
          message: `决策节点"${data.label || node.id}"应有至少2个出口`,
          nodeId: node.id
        });
      }
    });
  };

  /** 检查活动名称 */
  const checkActivityName = (nodes: Node[]) => {
    const activityTypes = ['sop-activity', 'sop-decision', 'sop-review'];
    const activityNodes = nodes.filter(n => activityTypes.includes(n.shape));

    activityNodes.forEach(node => {
      const data = node.getData() || {};
      if (!data.label || data.label.trim() === '') {
        errors.value.push({
          id: `no-name-${node.id}`,
          type: 'error',
          message: '活动节点缺少名称',
          nodeId: node.id
        });
      }
    });
  };

  /** 定位到问题节点 */
  const locateError = (error: ValidationError) => {
    if (!graph.value || !error.nodeId) return;

    const node = graph.value.getCellById(error.nodeId);
    if (node) {
      graph.value.cleanSelection();
      graph.value.select(node);
      graph.value.centerCell(node);

      // 高亮闪烁
      node.attr('body/stroke', '#ff4d4f');
      setTimeout(() => {
        node.attr('body/stroke', '#5F95FF');
      }, 2000);
    }
  };

  /** 清除错误 */
  const clearErrors = () => {
    errors.value = [];
  };

  return {
    errors,
    validating,
    validate,
    locateError,
    clearErrors
  };
}
