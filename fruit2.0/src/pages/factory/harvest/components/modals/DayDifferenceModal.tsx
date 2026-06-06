import React from 'react';
import { Modal, message } from 'antd';
import dayjs from 'dayjs';

interface DayDifferenceModalProps {
  visible: boolean;
  userSpecifiedDays: number;
  forwardAvgDays: number;
  onOk: () => void;
  onCancel: () => void;
}

export const DayDifferenceModal: React.FC<DayDifferenceModalProps> = ({
  visible,
  userSpecifiedDays,
  forwardAvgDays,
  onOk,
  onCancel
}) => {
  return (
    <Modal
      title="天数差异提示"
      open={visible}
      okText={`使用系统推荐天数 (${Math.round(forwardAvgDays)}天)`}
      cancelText={`使用我指定的天数 (${userSpecifiedDays}天)`}
      onOk={onOk}
      onCancel={onCancel}
    >
      <div>
        <p>您在逆向预测中指定的天数（{userSpecifiedDays}天）与系统正向预测的天数（约{Math.round(forwardAvgDays)}天）存在差异。</p>
        <p style={{ marginTop: 12 }}>
          {userSpecifiedDays < forwardAvgDays ?
            '您指定的天数少于系统推荐的天数，可能需要增加人力或设备投入。' :
            '您指定的天数多于系统推荐的天数，可以适当减少人力或设备投入以降低成本。'}
        </p>
        <p style={{ marginTop: 12, fontWeight: 'bold' }}>请选择以哪一个天数为依据进行工作：</p>
      </div>
    </Modal>
  );
};