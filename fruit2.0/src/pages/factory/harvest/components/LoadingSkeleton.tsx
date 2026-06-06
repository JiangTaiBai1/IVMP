import React from 'react';
import { Card, Skeleton, Col, Row } from 'antd';

interface LoadingSkeletonProps {
    count?: number;
}

const LoadingSkeleton: React.FC<LoadingSkeletonProps> = ({ count = 3 }) => {
    return (
        <Row gutter={[24, 24]}>
            {['待处理', '执行中', '已归档'].map((status, index) => (
                <Col key={status} span={8}>
                    <Card
                        title={status}
                        styles={{
                            body: {
                                minHeight: '75vh',
                                background: '#f8fafc',
                                borderRadius: 20,
                            },
                        }}
                    >
                        {Array.from({ length: count }).map((_, i) => (
                            <div key={i} style={{ marginBottom: 12 }}>
                                <Skeleton
                                    title
                                    paragraph={{ rows: 4 }}
                                    active
                                    style={{ width: '100%' }}
                                />
                            </div>
                        ))}
                    </Card>
                </Col>
            ))}
        </Row>
    );
};

export default LoadingSkeleton;