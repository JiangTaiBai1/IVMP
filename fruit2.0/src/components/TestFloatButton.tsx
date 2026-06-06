import React, { useState } from 'react';
import { FloatButton, Modal, Button } from 'antd';
import { RobotOutlined } from '@ant-design/icons';

const TestFloatButton: React.FC = () => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <FloatButton
        icon={<RobotOutlined />}
        type="primary"
        tooltip="测试AI助手"
        style={{ right: 32, bottom: 32, zIndex: 9999 }}
        onClick={() => {
          console.log('FloatButton clicked!');
          setOpen(true);
        }}
      />

      <Modal
        open={open}
        onCancel={() => setOpen(false)}
        footer={[
          <Button key="close" onClick={() => setOpen(false)}>
            关闭
          </Button>
        ]}
        title="测试模态框"
      >
        <p>这是一个测试模态框</p>
      </Modal>
    </>
  );
};

export default TestFloatButton;