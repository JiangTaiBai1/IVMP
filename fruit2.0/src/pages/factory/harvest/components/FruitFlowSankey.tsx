import React from 'react';
import { Card, Tooltip, Badge } from 'antd';
import { CarOutlined, ScissorOutlined, InboxOutlined } from '@ant-design/icons';
import './FruitFlowSankey.css';

interface FlowNode {
  id: string;
  name: string;
  type: 'transport' | 'sorting' | 'packing';
  value: number;
  details: {
    time: string;
    operator: string;
    quantity: number;
  };
}

interface FlowLink {
  source: string;
  target: string;
  value: number;
}

interface FruitFlowSankeyProps {
  nodes: FlowNode[];
  links: FlowLink[];
  onNodeClick: (node: FlowNode) => void;
}

const FruitFlowSankey: React.FC<FruitFlowSankeyProps> = ({
  nodes,
  links,
  onNodeClick,
}) => {
  const getNodeIcon = (type: string) => {
    switch (type) {
      case 'transport':
        return <CarOutlined />;
      case 'sorting':
        return <ScissorOutlined />;
      case 'packing':
        return <InboxOutlined />;
      default:
        return null;
    }
  };

  const getNodeColor = (type: string) => {
    switch (type) {
      case 'transport':
        return '#1890ff';
      case 'sorting':
        return '#52c41a';
      case 'packing':
        return '#faad14';
      default:
        return '#999';
    }
  };

  // Group nodes by type
  const transportNodes = nodes.filter((n) => n.type === 'transport');
  const sortingNodes = nodes.filter((n) => n.type === 'sorting');
  const packingNodes = nodes.filter((n) => n.type === 'packing');

  return (
    <Card title="果品流向追踪" className="glass-card" style={{ marginBottom: 16 }}>
      <div className="sankey-container">
        {/* Transport Column */}
        <div className="sankey-column">
          <div className="column-title">
            <CarOutlined /> 运输批次
          </div>
          {transportNodes.map((node) => (
            <Tooltip
              key={node.id}
              title={
                <div>
                  <div>批次: {node.name}</div>
                  <div>数量: {node.value} kg</div>
                  <div>时间: {node.details.time}</div>
                  <div>负责人: {node.details.operator}</div>
                </div>
              }
            >
              <div
                className="sankey-node"
                style={{ borderColor: getNodeColor(node.type) }}
                onClick={() => onNodeClick(node)}
              >
                <Badge color={getNodeColor(node.type)} />
                <span className="node-name">{node.name}</span>
                <span className="node-value">{node.value}kg</span>
              </div>
            </Tooltip>
          ))}
        </div>

        {/* Flow Lines */}
        <div className="sankey-flow">
          {links.map((link, index) => {
            const sourceNode = nodes.find((n) => n.id === link.source);
            const targetNode = nodes.find((n) => n.id === link.target);
            if (!sourceNode || !targetNode) return null;

            return (
              <div
                key={index}
                className="flow-line"
                style={{
                  background: `linear-gradient(to right, ${getNodeColor(
                    sourceNode.type
                  )}, ${getNodeColor(targetNode.type)})`,
                }}
              >
                <span className="flow-value">{link.value}kg</span>
              </div>
            );
          })}
        </div>

        {/* Sorting Column */}
        <div className="sankey-column">
          <div className="column-title">
            <ScissorOutlined /> 分果产线
          </div>
          {sortingNodes.map((node) => (
            <Tooltip
              key={node.id}
              title={
                <div>
                  <div>产线: {node.name}</div>
                  <div>处理量: {node.value} kg</div>
                  <div>时间: {node.details.time}</div>
                  <div>操作员: {node.details.operator}</div>
                </div>
              }
            >
              <div
                className="sankey-node"
                style={{ borderColor: getNodeColor(node.type) }}
                onClick={() => onNodeClick(node)}
              >
                <Badge color={getNodeColor(node.type)} />
                <span className="node-name">{node.name}</span>
                <span className="node-value">{node.value}kg</span>
              </div>
            </Tooltip>
          ))}
        </div>

        {/* Flow Lines 2 */}
        <div className="sankey-flow">
          {packingNodes.map((_, index) => (
            <div
              key={index}
              className="flow-line"
              style={{
                background: `linear-gradient(to right, #52c41a, #faad14)`,
              }}
            />
          ))}
        </div>

        {/* Packing Column */}
        <div className="sankey-column">
          <div className="column-title">
            <InboxOutlined /> 打包任务
          </div>
          {packingNodes.map((node) => (
            <Tooltip
              key={node.id}
              title={
                <div>
                  <div>任务: {node.name}</div>
                  <div>产量: {node.value} kg</div>
                  <div>完成时间: {node.details.time}</div>
                  <div>负责人: {node.details.operator}</div>
                </div>
              }
            >
              <div
                className="sankey-node"
                style={{ borderColor: getNodeColor(node.type) }}
                onClick={() => onNodeClick(node)}
              >
                <Badge color={getNodeColor(node.type)} />
                <span className="node-name">{node.name}</span>
                <span className="node-value">{node.value}kg</span>
              </div>
            </Tooltip>
          ))}
        </div>
      </div>
    </Card>
  );
};

export default FruitFlowSankey;