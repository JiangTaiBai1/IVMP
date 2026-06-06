import React, { useState } from 'react';
import './FruitTabs.css';

interface TabItem {
  key: string;
  label: string;
  icon?: React.ReactNode;
  content: React.ReactNode;
}

interface FruitTabsProps {
  tabs: TabItem[];
  defaultActiveKey?: string;
}

const FruitTabs: React.FC<FruitTabsProps> = ({ tabs, defaultActiveKey }) => {
  const [activeKey, setActiveKey] = useState(defaultActiveKey || tabs[0]?.key);

  const activeTab = tabs.find((tab) => tab.key === activeKey);

  return (
    <div className="fruit-tabs">
      <div className="fruit-tabs-nav">
        {tabs.map((tab) => (
          <div
            key={tab.key}
            className={`fruit-tab ${activeKey === tab.key ? 'active' : ''}`}
            onClick={() => setActiveKey(tab.key)}
          >
            <div className="tab-fruit">
              <div className={`fruit-body ${activeKey === tab.key ? 'ripe' : 'unripe'}`}>
                {tab.icon}
              </div>
              <div className="fruit-stem"></div>
            </div>
            <span className="tab-label">{tab.label}</span>
          </div>
        ))}
      </div>
      <div className="fruit-tabs-content">
        {activeTab?.content}
      </div>
    </div>
  );
};

export default FruitTabs;