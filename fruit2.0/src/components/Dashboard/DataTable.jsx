import React from 'react';

const DataTable = ({ data = [] }) => {
  return (
    <div className="data-table-container">
      <table className="data-table">
        <thead>
          <tr>
            <th>地块名称</th>
            <th>面积 (亩)</th>
            <th>产量 (kg)</th>
            <th>水果类型</th>
            <th>状态</th>
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td colSpan="5" style={{ textAlign: 'center', padding: '20px', color: 'rgba(255,255,255,0.7)' }}>
                暂无数据
              </td>
            </tr>
          ) : (
            data.map(plot => (
              <tr key={plot.id}>
                <td>{plot.name}</td>
                <td>{plot.area}</td>
                <td>{plot.yield}</td>
                <td>{plot.fruitType}</td>
                <td>
                  <span style={{ backgroundColor: plot.status === '正常' ? '#52c41a' : plot.status === '警告' ? '#faad14' : '#ff4d4f', color: '#fff', padding: '4px 8px', borderRadius: '4px', fontSize: '12px' }}>
                    {plot.status}
                  </span>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default DataTable;