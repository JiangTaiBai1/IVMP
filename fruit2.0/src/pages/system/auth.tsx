import React, { useState, useEffect } from "react";
import {
    Card,
    Tabs,
    Table,
    Button,
    Space,
    Input,
    Tag,
    Switch,
    Modal,
    Form,
    Select,
    message,
    Row,
    Col,
    List,
    Tree,
    DatePicker,
    Upload,
    Divider,
} from "antd";
import {
    PlusOutlined,
    SearchOutlined,
    EditOutlined,
    DeleteOutlined,
    SaveOutlined,
    ReloadOutlined,
    DownloadOutlined,
    UploadOutlined,
} from "@ant-design/icons";
import { userApi } from "@/services/xm/userApi";
import { logApi } from "@/services/xm/logApi";

const { TabPane } = Tabs;
const { TreeNode } = Tree;
const { RangePicker } = DatePicker;
const { Option } = Select;

const SystemAuth = () => {
    // 获取IP地址
    const getIPAddress = async () => {
        try {
            const response = await fetch('https://api.ipify.org?format=json');
            const data = await response.json();
            return data.ip;
        } catch (error) {
            console.error('获取IP地址失败:', error);
            return '未知IP';
        }
    };

    // 获取当前登录用户信息
    const getCurrentUser = () => {
        const userInfoStr = localStorage.getItem('userInfo');
        return userInfoStr ? JSON.parse(userInfoStr) : null;
    };

    const [userList, setUserList] = useState([]);
    const [userTotal, setUserTotal] = useState(0);
    const [userLoading, setUserLoading] = useState(false);
    const [userParams, setUserParams] = useState({
        pageNum: 1,
        pageSize: 10,
        keyword: "",
    });
    const [userModalVisible, setUserModalVisible] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [userForm] = Form.useForm();
    const [selectedUserIds, setSelectedUserIds] = useState([]);
    const [roleList, setRoleList] = useState([]);
    const [uploadModalVisible, setUploadModalVisible] = useState(false);

    const [selectedRole, setSelectedRole] = useState(null);
    const [checkedKeys, setCheckedKeys] = useState([]);
    const [previousCheckedKeys, setPreviousCheckedKeys] = useState([]);
    const [roleLoading, setRoleLoading] = useState(false);
    const [roleModalVisible, setRoleModalVisible] = useState(false);
    const [editingRole, setEditingRole] = useState(null);
    const [roleForm] = Form.useForm();
    const [permissionSearch, setPermissionSearch] = useState('');
    const [expandedKeys, setExpandedKeys] = useState([]);
    const [roleUserCount, setRoleUserCount] = useState({});
    const [permissionsChanged, setPermissionsChanged] = useState(false);

    const [logList, setLogList] = useState([]);
    const [logTotal, setLogTotal] = useState(0);
    const [logLoading, setLogLoading] = useState(false);
    const [logParams, setLogParams] = useState({
        pageNum: 1,
        pageSize: 10,
        keyword: "",
        startTime: null,
        endTime: null,
        operationType: null,
    });
    const [detailModalVisible, setDetailModalVisible] = useState(false);
    const [currentLog, setCurrentLog] = useState(null);

    const menuData = [
        {
            title: "数据看板",
            key: "dashboard",
            type: "module",
            children: [],
        },
        {
            title: "订单管理",
            key: "order",
            type: "module",
            children: [
                { title: "订单列表", key: "order:list", type: "permission" },
                { title: "订单详情", key: "order:detail", type: "permission" },
                { title: "收货管理", key: "order:receive", type: "permission" },
                { title: "物流管理", key: "order:logistics", type: "permission" },
            ],
        },
        {
            title: "采摘运输",
            key: "harvest",
            type: "module",
            children: [
                { title: "采摘规划", key: "harvest:plan", type: "permission" },
                { title: "分果打包", key: "harvest:packing", type: "permission" },
            ],
        },
        {
            title: "财务管理",
            key: "finance",
            type: "module",
            children: [
                { title: "薪资计算", key: "finance:salary", type: "permission" },
                { title: "财务报表", key: "finance:report", type: "permission" },
            ],
        },
        {
            title: "系统管理",
            key: "system",
            type: "module",
            children: [
                { title: "用户管理", key: "system:user", type: "permission", adminOnly: true },
                { title: "角色权限", key: "system:role", type: "permission", adminOnly: true },
                { title: "登录日志", key: "system:log", type: "permission" },
            ],
        },
    ];

    const permissionTemplates = [
        {
            name: "管理员",
            description: "拥有所有系统权限",
            permissions: [
                "dashboard",
                "order", "order:list", "order:detail", "order:receive", "order:logistics",
                "harvest", "harvest:plan", "harvest:packing",
                "finance", "finance:salary", "finance:report",
                "system", "system:user", "system:role", "system:log"
            ]
        },
        {
            name: "运营人员",
            description: "拥有业务操作权限，无系统管理权限",
            permissions: [
                "dashboard",
                "order", "order:list", "order:detail", "order:receive", "order:logistics",
                "harvest", "harvest:plan", "harvest:packing",
                "finance", "finance:salary", "finance:report"
            ]
        },
        {
            name: "只读人员",
            description: "仅拥有查看权限",
            permissions: [
                "dashboard",
                "order:list", "order:detail",
                "harvest:plan",
                "finance:report",
                "system:log"
            ]
        }
    ];

    const fetchUserList = async () => {
        setUserLoading(true);
        try {
            const res = await userApi.getUserList(userParams);
            console.log('用户列表响应：', res);
            let list = res.list || [];
            // 统一字段名：将 status 或 user_status 转换为 userStatus
            list = list.map((item: any) => ({
                ...item,
                userStatus: item.userStatus !== undefined ? item.userStatus : (item.status !== undefined ? item.status : 1),
                userId: item.userId,
                userName: item.userName,
                roleName: item.roleName,
            }));
            const total = res.total || list.length;
            setUserList(list);
            setUserTotal(total);
        } catch (error) {
            console.error("获取用户列表失败：", error);
            message.error("获取用户列表失败");
        } finally {
            setUserLoading(false);
        }
    };

    const fetchRoleList = async () => {
        try {
            const res = await userApi.getRoleList({ pageNum: 1, pageSize: 100 });
            console.log('角色列表原始响应：', res);
            let list = res.list || res.rows || res.data || [];
            console.log('处理后的角色数据：', list);
            setRoleList(list);
            fetchRoleUserCount();
        } catch (error) {
            console.error("获取角色列表失败：", error);
        }
    };

    const fetchRoleUserCount = async () => {
        try {
            const res = await userApi.getUserList({ pageNum: 1, pageSize: 1000 });
            const users = res.list || [];
            const countMap = {};
            users.forEach(user => {
                const roleId = user.roleId;
                if (roleId) {
                    countMap[roleId] = (countMap[roleId] || 0) + 1;
                }
            });
            setRoleUserCount(countMap);
        } catch (error) {
            console.error("获取角色用户数量失败：", error);
        }
    };

    const fetchRolePermissions = async (roleId) => {
        try {
            const res = await userApi.getRolePermissionList({ roleId, pageNum: 1, pageSize: 100 });
            console.log('角色权限响应：', res);
            const list = res.list || [];
            const permissions = list.map(item => item.permissionKey || item.permissionCode || item.permissionId);
            
            // 确保管理员权限的完整性
            const role = roleList.find(r => r.roleId === roleId);
            if (role && role.roleName === '管理员') {
                const allKeys = [];
                const traverse = (items) => {
                    items.forEach(item => {
                        allKeys.push(item.key);
                        if (item.children && item.children.length > 0) {
                            traverse(item.children);
                        }
                    });
                };
                traverse(menuData);
                setCheckedKeys(allKeys);
            } else {
                setCheckedKeys(permissions);
            }
            
            setPreviousCheckedKeys([...permissions]);
            setPermissionsChanged(false);
        } catch (error) {
            console.error("获取角色权限失败：", error);
            setCheckedKeys([]);
            setPreviousCheckedKeys([]);
            setPermissionsChanged(false);
        }
    };

    const handleSelectRole = (role) => {
        setSelectedRole(role);
        setPreviousCheckedKeys([]);
        setPermissionsChanged(false);
        fetchRolePermissions(role.roleId);
        setPermissionSearch('');
        setExpandedKeys([]);
    };

    const handlePermissionSearch = (value) => {
        setPermissionSearch(value);
        if (!value) {
            setExpandedKeys([]);
            return;
        }

        const findMatchingKeys = (data, searchValue) => {
            const keys = [];
            const traverse = (items) => {
                items.forEach(item => {
                    if (item.title.toLowerCase().includes(searchValue.toLowerCase())) {
                        keys.push(item.key);
                    }
                    if (item.children && item.children.length > 0) {
                        traverse(item.children);
                    }
                });
            };
            traverse(data);
            return keys;
        };

        const matchingKeys = findMatchingKeys(menuData, value);
        setExpandedKeys(matchingKeys);
        
        // 自动展开匹配的节点，确保搜索结果可见
        if (matchingKeys.length > 0) {
            const parentKeys = new Set();
            matchingKeys.forEach(key => {
                // 提取父节点的key
                const parts = key.split(':');
                if (parts.length > 1) {
                    parentKeys.add(parts[0]);
                }
            });
            setExpandedKeys([...expandedKeys, ...Array.from(parentKeys)]);
        }
    };

    const handleSavePermissions = async () => {
        if (!selectedRole) {
            message.warning("请先选择角色");
            return;
        }
        
        // 管理员权限保护：只有管理员可以修改管理员角色的权限
        const currentUser = getCurrentUser();
        if (selectedRole.roleName === '管理员' && !currentUser?.isAdmin) {
            message.error('只有管理员可以修改管理员角色的权限');
            return;
        }
        
        Modal.confirm({
            title: "确认保存权限",
            content: `确定要为角色 "${selectedRole.roleName}" 保存权限设置吗？`,
            onOk: async () => {
                setRoleLoading(true);
                try {
                    const permissionData = {
                        roleId: selectedRole.roleId,
                        permissions: checkedKeys.map(key => ({
                            permissionKey: key,
                            permissionCode: key
                        }))
                    };
                    console.log('保存权限数据：', permissionData);
                    await userApi.updateRolePermission(permissionData);
                    setPreviousCheckedKeys([...checkedKeys]);
                    setPermissionsChanged(false);
                    message.success("权限保存成功");
                    
                    // 记录权限变更审计日志
                    try {
                        const ipAddress = await getIPAddress();
                        await logApi.addOperationLog({
                            userId: currentUser?.userId,
                            operationType: 'UPDATE_PERMISSION',
                            moduleName: '角色权限',
                            operationContent: `用户 ${currentUser?.userName} 修改了角色 "${selectedRole.roleName}" 的权限`,
                            requestParams: JSON.stringify(permissionData),
                            ipAddress: ipAddress,
                            operationStatus: 'SUCCESS',
                            remark: '权限修改成功'
                        });
                    } catch (error) {
                        console.error('记录权限变更日志失败:', error);
                    }
                } catch (error) {
                    console.error("保存权限失败：", error);
                    message.error("保存权限失败：" + (error.message || '未知错误'));
                    
                    // 记录权限变更失败日志
                    try {
                        const ipAddress = await getIPAddress();
                        await logApi.addOperationLog({
                            userId: currentUser?.userId,
                            operationType: 'UPDATE_PERMISSION',
                            moduleName: '角色权限',
                            operationContent: `用户 ${currentUser?.userName} 尝试修改角色 "${selectedRole.roleName}" 的权限失败`,
                            ipAddress: ipAddress,
                            operationStatus: 'FAILED',
                            errorMsg: error.message || '未知错误',
                            remark: '权限修改失败'
                        });
                    } catch (error) {
                        console.error('记录权限变更失败日志失败:', error);
                    }
                } finally {
                    setRoleLoading(false);
                }
            }
        });
    };

    const handleUserSearch = () => {
        setUserParams({ ...userParams, pageNum: 1 });
        fetchUserList();
    };

    const handleUserReset = () => {
        setUserParams({ pageNum: 1, pageSize: userParams.pageSize, keyword: "" });
        fetchUserList();
    };

    const handleUserTableChange = (pagination) => {
        setUserParams({
            ...userParams,
            pageNum: pagination.current,
            pageSize: pagination.pageSize,
        });
        fetchUserList();
    };

    const handleOpenUserModal = (user = null) => {
        setEditingUser(user);
        if (user) {
            userForm.setFieldsValue({
                userName: user.userName,
                account: user.account,
                roleId: user.roleId,
                userStatus: user.userStatus,
                phone: user.phone,
                email: user.email,
            });
        } else {
            userForm.resetFields();
        }
        setUserModalVisible(true);
    };

    const handleSaveUser = async () => {
        try {
            const values = await userForm.validateFields();
            if (editingUser) {
                await userApi.updateUser({ ...values, userId: editingUser.userId });
                message.success("修改成功");
            } else {
                await userApi.addUser(values);
                message.success("新增成功");
            }
            setUserModalVisible(false);
            fetchUserList();
        } catch (error) {
            console.error("保存失败：", error);
            message.error("保存失败");
        }
    };

    const handleDeleteUser = async (userId) => {
        const currentUser = getCurrentUser();
        const ipAddress = await getIPAddress();

        Modal.confirm({
            title: "确认删除",
            content: "确定要删除该用户吗？",
            onOk: async () => {
                try {
                    await userApi.deleteUser(userId);
                    message.success("删除成功");
                    fetchUserList();

                    // 记录操作日志
                    try {
                        await logApi.addOperationLog({
                            userId: currentUser?.userId,
                            operationType: 'DELETE',
                            moduleName: '用户管理',
                            operationContent: `用户 ${currentUser?.userName} 删除了用户ID为 ${userId} 的用户`,
                            requestParams: JSON.stringify({ userId }),
                            ipAddress: ipAddress,
                            operationStatus: 'SUCCESS',
                            remark: '用户删除成功'
                        });
                    } catch (error) {
                        console.error('记录操作日志失败:', error);
                        // 日志记录失败不影响操作流程
                    }
                } catch (error) {
                    console.error("删除失败：", error);
                    message.error("删除失败");

                    // 记录操作日志
                    try {
                        await logApi.addOperationLog({
                            userId: currentUser?.userId,
                            operationType: 'DELETE',
                            moduleName: '用户管理',
                            operationContent: `用户 ${currentUser?.userName} 尝试删除用户ID为 ${userId} 的用户失败`,
                            requestParams: JSON.stringify({ userId }),
                            ipAddress: ipAddress,
                            operationStatus: 'FAILED',
                            errorMsg: error.message || '未知错误',
                            remark: '用户删除失败'
                        });
                    } catch (error) {
                        console.error('记录操作日志失败:', error);
                    }
                }
            },
        });
    };

    const handleStatusChange = async (userId, checked) => {
        const currentUser = getCurrentUser();
        const ipAddress = await getIPAddress();
        const statusText = checked ? "启用" : "禁用";

        try {
            await userApi.updateUser({ userId, userStatus: checked ? 1 : 0 });
            message.success("状态更新成功");
            fetchUserList();

            // 记录操作日志
            try {
                await logApi.addOperationLog({
                    userId: currentUser?.userId,
                    operationType: checked ? 'ENABLE' : 'DISABLE',
                    moduleName: '用户管理',
                    operationContent: `用户 ${currentUser?.userName} ${statusText}了用户ID为 ${userId} 的用户`,
                    requestParams: JSON.stringify({ userId, userStatus: checked ? 1 : 0 }),
                    ipAddress: ipAddress,
                    operationStatus: 'SUCCESS',
                    remark: `用户${statusText}成功`
                });
            } catch (error) {
                console.error('记录操作日志失败:', error);
                // 日志记录失败不影响操作流程
            }
        } catch (error) {
            console.error("状态更新失败：", error);
            message.error("状态更新失败");

            // 记录操作日志
            try {
                await logApi.addOperationLog({
                    userId: currentUser?.userId,
                    operationType: checked ? 'ENABLE' : 'DISABLE',
                    moduleName: '用户管理',
                    operationContent: `用户 ${currentUser?.userName} 尝试${statusText}用户ID为 ${userId} 的用户失败`,
                    requestParams: JSON.stringify({ userId, userStatus: checked ? 1 : 0 }),
                    ipAddress: ipAddress,
                    operationStatus: 'FAILED',
                    errorMsg: error.message || '未知错误',
                    remark: `用户${statusText}失败`
                });
            } catch (error) {
                console.error('记录操作日志失败:', error);
            }
        }
    };

    const handleBatchDelete = () => {
        if (selectedUserIds.length === 0) {
            message.warning("请选择要删除的用户");
            return;
        }
        const currentUser = getCurrentUser();
        const ipAddress = getIPAddress();

        Modal.confirm({
            title: "确认批量删除",
            content: `确定要删除选中的 ${selectedUserIds.length} 个用户吗？`,
            onOk: async () => {
                try {
                    for (const userId of selectedUserIds) {
                        await userApi.deleteUser(userId);
                    }
                    message.success("批量删除成功");
                    setSelectedUserIds([]);
                    fetchUserList();

                    // 记录操作日志
                    try {
                        await logApi.addOperationLog({
                            userId: currentUser?.userId,
                            operationType: 'BATCH_DELETE',
                            moduleName: '用户管理',
                            operationContent: `用户 ${currentUser?.userName} 批量删除了 ${selectedUserIds.length} 个用户，用户ID：${selectedUserIds.join(', ')}`,
                            requestParams: JSON.stringify({ userIds: selectedUserIds }),
                            ipAddress: await ipAddress,
                            operationStatus: 'SUCCESS',
                            remark: '批量删除用户成功'
                        });
                    } catch (error) {
                        console.error('记录操作日志失败:', error);
                        // 日志记录失败不影响操作流程
                    }
                } catch (error) {
                    console.error("批量删除失败：", error);
                    message.error("批量删除失败");

                    // 记录操作日志
                    try {
                        await logApi.addOperationLog({
                            userId: currentUser?.userId,
                            operationType: 'BATCH_DELETE',
                            moduleName: '用户管理',
                            operationContent: `用户 ${currentUser?.userName} 尝试批量删除 ${selectedUserIds.length} 个用户失败`,
                            requestParams: JSON.stringify({ userIds: selectedUserIds }),
                            ipAddress: await ipAddress,
                            operationStatus: 'FAILED',
                            errorMsg: error.message || '未知错误',
                            remark: '批量删除用户失败'
                        });
                    } catch (error) {
                        console.error('记录操作日志失败:', error);
                    }
                }
            },
        });
    };

    const handleBatchEnable = () => {
        if (selectedUserIds.length === 0) {
            message.warning("请选择要启用的用户");
            return;
        }
        const currentUser = getCurrentUser();
        const ipAddress = getIPAddress();

        Modal.confirm({
            title: "确认批量启用",
            content: `确定要启用选中的 ${selectedUserIds.length} 个用户吗？`,
            onOk: async () => {
                try {
                    for (const userId of selectedUserIds) {
                        await userApi.updateUser({ userId, userStatus: 1 });
                    }
                    message.success("批量启用成功");
                    setSelectedUserIds([]);
                    fetchUserList();

                    // 记录操作日志
                    try {
                        await logApi.addOperationLog({
                            userId: currentUser?.userId,
                            operationType: 'BATCH_ENABLE',
                            moduleName: '用户管理',
                            operationContent: `用户 ${currentUser?.userName} 批量启用了 ${selectedUserIds.length} 个用户，用户ID：${selectedUserIds.join(', ')}`,
                            requestParams: JSON.stringify({ userIds: selectedUserIds, userStatus: 1 }),
                            ipAddress: await ipAddress,
                            operationStatus: 'SUCCESS',
                            remark: '批量启用用户成功'
                        });
                    } catch (error) {
                        console.error('记录操作日志失败:', error);
                        // 日志记录失败不影响操作流程
                    }
                } catch (error) {
                    console.error("批量启用失败：", error);
                    message.error("批量启用失败");

                    // 记录操作日志
                    try {
                        await logApi.addOperationLog({
                            userId: currentUser?.userId,
                            operationType: 'BATCH_ENABLE',
                            moduleName: '用户管理',
                            operationContent: `用户 ${currentUser?.userName} 尝试批量启用 ${selectedUserIds.length} 个用户失败`,
                            requestParams: JSON.stringify({ userIds: selectedUserIds, userStatus: 1 }),
                            ipAddress: await ipAddress,
                            operationStatus: 'FAILED',
                            errorMsg: error.message || '未知错误',
                            remark: '批量启用用户失败'
                        });
                    } catch (error) {
                        console.error('记录操作日志失败:', error);
                    }
                }
            },
        });
    };

    const handleBatchDisable = () => {
        if (selectedUserIds.length === 0) {
            message.warning("请选择要禁用的用户");
            return;
        }
        const currentUser = getCurrentUser();
        const ipAddress = getIPAddress();

        Modal.confirm({
            title: "确认批量禁用",
            content: `确定要禁用选中的 ${selectedUserIds.length} 个用户吗？`,
            onOk: async () => {
                try {
                    for (const userId of selectedUserIds) {
                        await userApi.updateUser({ userId, userStatus: 0 });
                    }
                    message.success("批量禁用成功");
                    setSelectedUserIds([]);
                    fetchUserList();

                    // 记录操作日志
                    try {
                        await logApi.addOperationLog({
                            userId: currentUser?.userId,
                            operationType: 'BATCH_DISABLE',
                            moduleName: '用户管理',
                            operationContent: `用户 ${currentUser?.userName} 批量禁用了 ${selectedUserIds.length} 个用户，用户ID：${selectedUserIds.join(', ')}`,
                            requestParams: JSON.stringify({ userIds: selectedUserIds, userStatus: 0 }),
                            ipAddress: await ipAddress,
                            operationStatus: 'SUCCESS',
                            remark: '批量禁用用户成功'
                        });
                    } catch (error) {
                        console.error('记录操作日志失败:', error);
                        // 日志记录失败不影响操作流程
                    }
                } catch (error) {
                    console.error("批量禁用失败：", error);
                    message.error("批量禁用失败");

                    // 记录操作日志
                    try {
                        await logApi.addOperationLog({
                            userId: currentUser?.userId,
                            operationType: 'BATCH_DISABLE',
                            moduleName: '用户管理',
                            operationContent: `用户 ${currentUser?.userName} 尝试批量禁用 ${selectedUserIds.length} 个用户失败`,
                            requestParams: JSON.stringify({ userIds: selectedUserIds, userStatus: 0 }),
                            ipAddress: await ipAddress,
                            operationStatus: 'FAILED',
                            errorMsg: error.message || '未知错误',
                            remark: '批量禁用用户失败'
                        });
                    } catch (error) {
                        console.error('记录操作日志失败:', error);
                    }
                }
            },
        });
    };

    const handleExportUsers = async () => {
        try {
            const res = await userApi.exportUserList();
            const blob = new Blob([res], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `用户数据_${new Date().toISOString().slice(0, 10)}.xlsx`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            message.success("导出成功");
        } catch (error) {
            console.error("导出失败：", error);
            message.error("导出失败");
        }
    };

    const handleImportUsers = async (file) => {
        const formData = new FormData();
        formData.append('file', file);
        try {
            await userApi.importUserList(formData);
            message.success("导入成功");
            setUploadModalVisible(false);
            fetchUserList();
        } catch (error) {
            console.error("导入失败：", error);
            message.error("导入失败");
        }
        return false;
    };

    const handleResetPassword = (userId) => {
        Modal.confirm({
            title: "重置密码",
            content: "确定要重置该用户的密码吗？系统将生成一个新的随机安全密码。",
            onOk: async () => {
                try {
                    const response = await userApi.resetPassword(userId);
                    const newPassword = response?.data || response;
                    Modal.success({
                        title: "密码重置成功",
                        content: (
                            <div>
                                <p>新密码为：<strong style={{ color: '#cf1322', fontSize: '16px' }}>{newPassword}</strong></p>
                                <p style={{ color: '#ff4d4f', marginTop: 8 }}>⚠ 此密码仅显示一次，请妥善记录并告知用户。</p>
                                <p>用户首次登录后建议立即修改密码。</p>
                            </div>
                        ),
                    });
                } catch (error) {
                    console.error("密码重置失败：", error);
                    message.error("密码重置失败");
                }
            },
        });
    };

    const handleAddRole = async () => {
        try {
            const values = await roleForm.validateFields();
            if (editingRole) {
                await userApi.updateRole({ ...values, roleId: editingRole.roleId });
                message.success("修改角色成功");
            } else {
                await userApi.addRole(values);
                message.success("新增角色成功");
            }
            setRoleModalVisible(false);
            roleForm.resetFields();
            setEditingRole(null);
            fetchRoleList();
        } catch (error) {
            console.error("保存角色失败：", error);
            message.error("保存角色失败");
        }
    };

    const handleEditRole = (role) => {
        setEditingRole(role);
        roleForm.setFieldsValue({
            roleName: role.roleName,
            roleDesc: role.roleDesc
        });
        setRoleModalVisible(true);
    };

    const handleDeleteRole = async (roleId) => {
        Modal.confirm({
            title: "确认删除",
            content: "确定要删除该角色吗？",
            onOk: async () => {
                try {
                    await userApi.deleteRole(roleId);
                    message.success("删除成功");
                    fetchRoleList();
                } catch (error) {
                    console.error("删除失败：", error);
                    message.error("删除失败");
                }
            },
        });
    };

    const fetchLogList = async () => {
        setLogLoading(true);
        try {
            const res = await userApi.getLogList(logParams);
            const list = res.list || [];
            setLogList(list);
            setLogTotal(list.length);
        } catch (error) {
            console.error("获取登录日志失败：", error);
        } finally {
            setLogLoading(false);
        }
    };

    const handleLogSearch = () => {
        setLogParams({ ...logParams, pageNum: 1 });
        fetchLogList();
    };

    const handleLogReset = () => {
        setLogParams({
            pageNum: 1,
            pageSize: 10,
            keyword: "",
            startTime: null,
            endTime: null,
        });
        fetchLogList();
    };

    const handleLogTableChange = (pagination) => {
        setLogParams({
            ...logParams,
            pageNum: pagination.current,
            pageSize: pagination.pageSize,
        });
        fetchLogList();
    };

    const handleDateChange = (dates) => {
        if (dates) {
            setLogParams({
                ...logParams,
                startTime: dates[0]?.format("YYYY-MM-DD HH:mm:ss"),
                endTime: dates[1]?.format("YYYY-MM-DD HH:mm:ss"),
            });
        } else {
            setLogParams({
                ...logParams,
                startTime: null,
                endTime: null,
            });
        }
    };

    const handleLogDetail = (log) => {
        setCurrentLog(log);
        setDetailModalVisible(true);
    };

    const renderTreeNodes = (data) => {
        return data.map((item) => {
            let title = item.title;
            if (item.adminOnly) {
                title = (
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        {item.title}
                        <Tag size="small" color="red" style={{ margin: 0 }}>管理员</Tag>
                    </span>
                );
            }
            if (item.children && item.children.length > 0) {
                return (
                    <TreeNode title={title} key={item.key}>
                        {renderTreeNodes(item.children)}
                    </TreeNode>
                );
            }
            return <TreeNode title={title} key={item.key} />;
        });
    };

    useEffect(() => {
        fetchUserList();
        fetchRoleList();
        fetchLogList();
    }, []);

    return (
        <div style={{ padding: 24, background: '#f0f2f5', minHeight: '100vh' }}>
            <Card title="权限与审计" bordered={false}>
                <Tabs defaultActiveKey="user">
                    <TabPane tab="用户管理" key="user">
                        <div style={{ marginBottom: 24 }}>
                            <Row gutter={[16, 16]}>
                                <Col xs={24} sm={12} md={8}>
                                    <Input
                                        placeholder="请输入用户名/账号"
                                        value={userParams.keyword}
                                        onChange={(e) => setUserParams({ ...userParams, keyword: e.target.value })}
                                        prefix={<SearchOutlined />}
                                        allowClear
                                        size="large"
                                    />
                                </Col>
                                <Col xs={24} sm={12} md={16}>
                                    <Space size="middle" wrap>
                                        <Button
                                            type="primary"
                                            size="large"
                                            onClick={handleUserSearch}
                                        >
                                            查询
                                        </Button>
                                        <Button
                                            size="large"
                                            onClick={handleUserReset}
                                        >
                                            重置
                                        </Button>
                                        {/* 暂时注释批量操作按钮 */}
                                        {/* <Button
                                            type="default"
                                            size="large"
                                            onClick={handleBatchEnable}
                                            disabled={selectedUserIds.length === 0}
                                        >
                                            批量启用
                                        </Button>
                                        <Button
                                            type="default"
                                            size="large"
                                            onClick={handleBatchDisable}
                                            disabled={selectedUserIds.length === 0}
                                        >
                                            批量禁用
                                        </Button>
                                        <Button
                                            type="danger"
                                            size="large"
                                            onClick={handleBatchDelete}
                                            disabled={selectedUserIds.length === 0}
                                        >
                                            批量删除
                                        </Button> */}
                                        <Button
                                            type="default"
                                            size="large"
                                            icon={<DownloadOutlined />}
                                            onClick={handleExportUsers}
                                        >
                                            导出用户
                                        </Button>
                                        <Button
                                            type="default"
                                            size="large"
                                            icon={<UploadOutlined />}
                                            onClick={() => setUploadModalVisible(true)}
                                        >
                                            导入用户
                                        </Button>
                                        <Button
                                            type="primary"
                                            size="large"
                                            icon={<PlusOutlined />}
                                            onClick={() => handleOpenUserModal()}
                                        >
                                            新增用户
                                        </Button>
                                    </Space>
                                </Col>
                            </Row>
                        </div>

                        <Card bordered={false}>
                            <Table
                                columns={[
                                    { title: "用户ID", dataIndex: "userId", key: "userId", width: 100 },
                                    { title: "用户名", dataIndex: "userName", key: "userName" },
                                    { title: "账号", dataIndex: "account", key: "account" },
                                    {
                                        title: "角色",
                                        dataIndex: "roleName",
                                        key: "roleName",
                                        render: (roleName) => <Tag color="blue">{roleName}</Tag>,
                                    },
                                    {
                                        title: "状态",
                                        dataIndex: "userStatus",
                                        key: "userStatus",
                                        render: (userStatus, record) => (
                                            <Switch
                                                checked={userStatus === 1}
                                                onChange={(checked) => handleStatusChange(record.userId, checked)}
                                                checkedChildren="启用"
                                                unCheckedChildren="禁用"
                                            />
                                        ),
                                    },
                                    { title: "手机号", dataIndex: "phone", key: "phone" },
                                    { title: "邮箱", dataIndex: "email", key: "email" },
                                    {
                                        title: "操作",
                                        key: "action",
                                        width: 200,
                                        render: (_, record) => (
                                            <Space size="small">
                                                <Button
                                                    type="link"
                                                    size="small"
                                                    icon={<EditOutlined />}
                                                    onClick={() => handleOpenUserModal(record)}
                                                >
                                                    编辑
                                                </Button>
                                                <Button
                                                    type="link"
                                                    size="small"
                                                    onClick={() => handleResetPassword(record.userId)}
                                                >
                                                    重置密码
                                                </Button>
                                                <Button
                                                    type="link"
                                                    size="small"
                                                    danger
                                                    icon={<DeleteOutlined />}
                                                    onClick={() => handleDeleteUser(record.userId)}
                                                >
                                                    删除
                                                </Button>
                                            </Space>
                                        ),
                                    },
                                ]}
                                dataSource={userList}
                                rowKey="userId"
                                loading={userLoading}
                                pagination={{
                                    current: userParams.pageNum,
                                    pageSize: userParams.pageSize,
                                    total: userTotal,
                                    showTotal: (total) => `共 ${total} 条`,
                                    showSizeChanger: true,
                                }}
                                onChange={handleUserTableChange}
                            />
                        </Card>
                    </TabPane>

                    <TabPane tab="角色权限" key="role">
                        <Row gutter={[16, 16]}>
                            <Col xs={24} md={8}>
                                <Card
                                    title="角色列表"
                                    bordered={false}
                                    extra={
                                        <Button
                                            type="primary"
                                            size="large"
                                            icon={<PlusOutlined />}
                                            onClick={() => setRoleModalVisible(true)}
                                        >
                                            新增角色
                                        </Button>
                                    }
                                >
                                    <div style={{ maxHeight: '500px', overflowY: 'auto' }}>
                                        {roleList.map((item) => (
                                            <div
                                                key={item.roleId}
                                                style={{
                                                    cursor: "pointer",
                                                    backgroundColor: selectedRole?.roleId === item.roleId ? "#e6f7ff" : "transparent",
                                                    padding: "12px 16px",
                                                    borderRadius: 8,
                                                    borderBottom: '1px solid #f0f0f0',
                                                    display: 'flex',
                                                    justifyContent: 'space-between',
                                                    alignItems: 'center',
                                                    transition: 'all 0.3s ease'
                                                }}
                                                onClick={() => handleSelectRole(item)}
                                                onMouseEnter={(e) => {
                                                    if (selectedRole?.roleId !== item.roleId) {
                                                        e.currentTarget.style.backgroundColor = '#f5f5f5';
                                                    }
                                                }}
                                                onMouseLeave={(e) => {
                                                    if (selectedRole?.roleId !== item.roleId) {
                                                        e.currentTarget.style.backgroundColor = 'transparent';
                                                    }
                                                }}
                                            >
                                                <div style={{ flex: 1 }}>
                                                    <div style={{ marginBottom: item.roleDesc ? 4 : 0, display: 'flex', alignItems: 'center' }}>
                                                        <span style={{
                                                            fontWeight: selectedRole?.roleId === item.roleId ? 600 : 400,
                                                            fontSize: '15px',
                                                            marginRight: 8,
                                                            color: selectedRole?.roleId === item.roleId ? '#1890ff' : '#333'
                                                        }}>
                                                            {item.roleName}
                                                        </span>
                                                        <Tag size="small" color="blue">
                                                            {roleUserCount[item.roleId] || 0} 个用户
                                                        </Tag>
                                                    </div>
                                                    {item.roleDesc && (
                                                        <div style={{ fontSize: '12px', color: '#999' }}>
                                                            {item.roleDesc}
                                                        </div>
                                                    )}
                                                </div>
                                                <div onClick={(e) => e.stopPropagation()}>
                                                    <Space size="small">
                                                        <Button
                                                            type="text"
                                                            size="small"
                                                            icon={<EditOutlined />}
                                                            onClick={() => handleEditRole(item)}
                                                        >
                                                            编辑
                                                        </Button>
                                                        <Button
                                                            type="text"
                                                            size="small"
                                                            danger
                                                            icon={<DeleteOutlined />}
                                                            onClick={() => handleDeleteRole(item.roleId)}
                                                        >
                                                            删除
                                                        </Button>
                                                    </Space>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </Card>
                            </Col>

                            <Col xs={24} md={16}>
                                <Card
                                    title={
                                        <Space>
                                            `${selectedRole?.roleName || "请选择角色"} - 权限配置`
                                            {selectedRole && (
                                                <Select
                                                    placeholder="选择权限模板"
                                                    style={{ width: 180 }}
                                                    onChange={(templateName) => {
                                                        const template = permissionTemplates.find(t => t.name === templateName);
                                                        if (template) {
                                                            setCheckedKeys(template.permissions);
                                                            setPermissionsChanged(true);
                                                        }
                                                    }}
                                                >
                                                    {permissionTemplates.map(template => (
                                                        <Option key={template.name} value={template.name}>
                                                            {template.name}
                                                        </Option>
                                                    ))}
                                                </Select>
                                            )}
                                            {selectedRole && permissionsChanged && (
                                                <Tag color="orange" style={{ marginLeft: 12 }}>
                                                    有未保存的变更
                                                </Tag>
                                            )}
                                        </Space>
                                    }
                                    bordered={false}
                                    extra={
                                        <Space>
                                            {selectedRole && permissionsChanged && previousCheckedKeys.length > 0 && (
                                                <Button
                                                    type="default"
                                                    size="large"
                                                    onClick={() => {
                                                        setCheckedKeys([...previousCheckedKeys]);
                                                        setPermissionsChanged(false);
                                                        message.success('已撤销到上一次保存的权限状态');
                                                    }}
                                                >
                                                    撤销
                                                </Button>
                                            )}
                                            <Button
                                                type="primary"
                                                size="large"
                                                icon={<SaveOutlined />}
                                                loading={roleLoading}
                                                onClick={handleSavePermissions}
                                            >
                                                保存权限
                                            </Button>
                                        </Space>
                                    }
                                >
                                    {selectedRole ? (
                                        <div>
                                            <div style={{ marginBottom: 16 }}>
                                                <Row gutter={[16, 16]}>
                                                    <Col xs={24} md={6}>
                                                        <Input
                                                            placeholder="搜索权限"
                                                            value={permissionSearch}
                                                            onChange={(e) => handlePermissionSearch(e.target.value)}
                                                            prefix={<SearchOutlined />}
                                                            allowClear
                                                            style={{ width: '100%' }}
                                                        />
                                                    </Col>
                                                    <Col xs={24} md={6}>
                                                        <Select
                                                            placeholder="按模块筛选"
                                                            allowClear
                                                            style={{ width: '100%' }}
                                                            onChange={(moduleKey) => {
                                                                if (moduleKey) {
                                                                    const module = menuData.find(item => item.key === moduleKey);
                                                                    if (module) {
                                                                        const moduleKeys = [module.key];
                                                                        if (module.children && module.children.length > 0) {
                                                                            module.children.forEach(child => moduleKeys.push(child.key));
                                                                        }
                                                                        setExpandedKeys(moduleKeys);
                                                                    }
                                                                } else {
                                                                    setExpandedKeys([]);
                                                                }
                                                            }}
                                                        >
                                                            {menuData.map(module => (
                                                                <Option key={module.key} value={module.key}>
                                                                    {module.title}
                                                                </Option>
                                                            ))}
                                                        </Select>
                                                    </Col>
                                                    <Col xs={24} md={6}>
                                                        <Select
                                                            placeholder="按权限类型筛选"
                                                            allowClear
                                                            style={{ width: '100%' }}
                                                            onChange={(type) => {
                                                                if (type === 'admin') {
                                                                    const adminKeys = [];
                                                                    const traverse = (items) => {
                                                                        items.forEach(item => {
                                                                            if (item.adminOnly) {
                                                                                adminKeys.push(item.key);
                                                                            }
                                                                            if (item.children && item.children.length > 0) {
                                                                                traverse(item.children);
                                                                            }
                                                                        });
                                                                    };
                                                                    traverse(menuData);
                                                                    setExpandedKeys(adminKeys);
                                                                } else if (type === 'normal') {
                                                                    const normalKeys = [];
                                                                    const traverse = (items) => {
                                                                        items.forEach(item => {
                                                                            if (!item.adminOnly) {
                                                                                normalKeys.push(item.key);
                                                                            }
                                                                            if (item.children && item.children.length > 0) {
                                                                                traverse(item.children);
                                                                            }
                                                                        });
                                                                    };
                                                                    traverse(menuData);
                                                                    setExpandedKeys(normalKeys);
                                                                } else {
                                                                    setExpandedKeys([]);
                                                                }
                                                            }}
                                                        >
                                                            <Option value="admin">管理员权限</Option>
                                                            <Option value="normal">普通权限</Option>
                                                        </Select>
                                                    </Col>
                                                    <Col xs={24} md={6}>
                                                        <Space size="middle" wrap>
                                                            <Button
                                                                type="primary"
                                                                size="small"
                                                                onClick={() => {
                                                                    const getAllKeys = (data) => {
                                                                        const keys = [];
                                                                        const traverse = (items) => {
                                                                            items.forEach(item => {
                                                                                keys.push(item.key);
                                                                                if (item.children && item.children.length > 0) {
                                                                                    traverse(item.children);
                                                                                }
                                                                            });
                                                                        };
                                                                        traverse(data);
                                                                        return keys;
                                                                    };
                                                                    setCheckedKeys(getAllKeys(menuData));
                                                                    message.success('已全选所有权限');
                                                                }}
                                                            >
                                                                全选所有
                                                            </Button>
                                                            <Button
                                                                type="default"
                                                                size="small"
                                                                onClick={() => {
                                                                    setCheckedKeys([]);
                                                                    message.success('已取消全选');
                                                                }}
                                                            >
                                                                取消全选
                                                            </Button>
                                                        </Space>
                                                    </Col>
                                                </Row>
                                                <Row gutter={[16, 16]} style={{ marginTop: 8 }}>
                                                    <Col xs={24}>
                                                        <Space size="middle" wrap>
                                                            <Button
                                                                type="default"
                                                                size="small"
                                                                onClick={() => {
                                                                    const getAllKeys = (data) => {
                                                                        const keys = [];
                                                                        const traverse = (items) => {
                                                                            items.forEach(item => {
                                                                                keys.push(item.key);
                                                                                if (item.children && item.children.length > 0) {
                                                                                    traverse(item.children);
                                                                                }
                                                                            });
                                                                        };
                                                                        traverse(data);
                                                                        return keys;
                                                                    };
                                                                    setExpandedKeys(getAllKeys(menuData));
                                                                }}
                                                            >
                                                                展开所有
                                                            </Button>
                                                            <Button
                                                                type="default"
                                                                size="small"
                                                                onClick={() => setExpandedKeys([])}
                                                            >
                                                                折叠所有
                                                            </Button>
                                                            <Button
                                                                type="default"
                                                                size="small"
                                                                onClick={() => {
                                                                    const adminKeys = [];
                                                                    const traverse = (items) => {
                                                                        items.forEach(item => {
                                                                            if (item.adminOnly) {
                                                                                adminKeys.push(item.key);
                                                                            }
                                                                            if (item.children && item.children.length > 0) {
                                                                                traverse(item.children);
                                                                            }
                                                                        });
                                                                    };
                                                                    traverse(menuData);
                                                                    setCheckedKeys(adminKeys);
                                                                    message.success('已选择所有管理员权限');
                                                                }}
                                                            >
                                                                仅选管理员权限
                                                            </Button>
                                                            <Button
                                                                type="default"
                                                                size="small"
                                                                onClick={() => {
                                                                    const normalKeys = [];
                                                                    const traverse = (items) => {
                                                                        items.forEach(item => {
                                                                            if (!item.adminOnly) {
                                                                                normalKeys.push(item.key);
                                                                            }
                                                                            if (item.children && item.children.length > 0) {
                                                                                traverse(item.children);
                                                                            }
                                                                        });
                                                                    };
                                                                    traverse(menuData);
                                                                    setCheckedKeys(normalKeys);
                                                                    message.success('已选择所有普通权限');
                                                                }}
                                                            >
                                                                仅选普通权限
                                                            </Button>
                                                        </Space>
                                                    </Col>
                                                </Row>
                                            </div>
                                            <Tree
                                                checkable
                                                checkedKeys={checkedKeys}
                                                onCheck={(checkedKeysValue) => {
                                                    setCheckedKeys(checkedKeysValue || []);
                                                    setPermissionsChanged(true);
                                                }}
                                                expandedKeys={expandedKeys}
                                                onExpand={(keys) => setExpandedKeys(keys || [])}
                                                defaultExpandAll
                                            >
                                                {renderTreeNodes(menuData)}
                                            </Tree>
                                        </div>
                                    ) : (
                                        <div style={{ textAlign: "center", padding: "60px 0", color: "#999" }}>
                                            <div style={{ fontSize: 48, marginBottom: 16 }}>👤</div>
                                            <div style={{ fontSize: 16 }}>请先选择左侧角色</div>
                                        </div>
                                    )}
                                </Card>
                            </Col>
                        </Row>
                    </TabPane>

                    <TabPane tab="操作日志" key="log">
                        <div style={{ marginBottom: 24 }}>
                            <Row gutter={[16, 16]}>
                                <Col xs={24} sm={12} md={6}>
                                    <Input
                                        placeholder="请搜索"
                                        value={logParams.keyword}
                                        onChange={(e) => setLogParams({ ...logParams, keyword: e.target.value })}
                                        prefix={<SearchOutlined />}
                                        allowClear
                                        size="large"
                                    />
                                </Col>
                                <Col xs={24} sm={12} md={10}>
                                    <RangePicker
                                        showTime
                                        format="YYYY-MM-DD HH:mm:ss"
                                        placeholder={["开始时间", "结束时间"]}
                                        onChange={handleDateChange}
                                        style={{ width: "100%" }}
                                        size="large"
                                    />
                                </Col>
                                <Col xs={24} sm={24} md={8}>
                                    <Space size="middle" wrap>
                                        <Button
                                            type="primary"
                                            size="large"
                                            onClick={handleLogSearch}
                                        >
                                            查询
                                        </Button>
                                        <Button
                                            size="large"
                                            icon={<ReloadOutlined />}
                                            onClick={handleLogReset}
                                        >
                                            重置
                                        </Button>
                                    </Space>
                                </Col>
                            </Row>
                        </div>

                        <Card bordered={false}>
                            <Table
                                columns={[
                                    { title: "日志ID", dataIndex: "logId", key: "logId", width: 80 },
                                    { title: "操作人", dataIndex: "operatorName", key: "operatorName" },
                                    { title: "操作类型", dataIndex: "operationType", key: "operationType" },
                                    { title: "操作内容", dataIndex: "operationContent", key: "operationContent" },
                                    { title: "IP地址", dataIndex: "ip", key: "ip" },
                                    { title: "操作时间", dataIndex: "operationTime", key: "operationTime" },
                                    {
                                        title: "状态",
                                        dataIndex: "status",
                                        key: "status",
                                        render: (status) => (
                                            <Tag
                                                color={status === 1 ? "success" : "error"}
                                            >
                                                {status === 1 ? "成功" : "失败"}
                                            </Tag>
                                        ),
                                    },
                                    {
                                        title: "操作",
                                        key: "action",
                                        width: 100,
                                        render: (_, record) => (
                                            <Button type="link" size="small" onClick={() => handleLogDetail(record)}>
                                                查看详情
                                            </Button>
                                        ),
                                    },
                                ]}
                                dataSource={logList}
                                rowKey="logId"
                                loading={logLoading}
                                pagination={{
                                    current: logParams.pageNum,
                                    pageSize: logParams.pageSize,
                                    total: logTotal,
                                    showTotal: (total) => `共 ${total} 条`,
                                    showSizeChanger: true,
                                }}
                                onChange={handleLogTableChange}
                            />
                        </Card>
                    </TabPane>
                </Tabs>
            </Card>

            <Modal
                title={editingUser ? "编辑用户" : "新增用户"}
                open={userModalVisible}
                onOk={handleSaveUser}
                onCancel={() => setUserModalVisible(false)}
                width={600}
                centered
                okText="保存"
                cancelText="取消"
            >
                <Form form={userForm} layout="vertical" size="large">
                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item
                                name="userName"
                                label="用户名"
                                rules={[{ required: true, message: "请输入用户名" }]}
                            >
                                <Input placeholder="请输入用户名" />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item
                                name="account"
                                label="账号"
                                rules={[{ required: true, message: "请输入账号" }]}
                            >
                                <Input placeholder="请输入账号" disabled={!!editingUser} />
                            </Form.Item>
                        </Col>
                    </Row>
                    {!editingUser && (
                        <Form.Item
                            name="password"
                            label="密码"
                            rules={[{ required: true, message: "请输入密码" }]}
                        >
                            <Input.Password placeholder="请输入密码" />
                        </Form.Item>
                    )}
                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item
                                name="roleId"
                                label="角色"
                                rules={[{ required: true, message: "请选择角色" }]}
                            >
                                <Select placeholder="请选择角色">
                                    {roleList.map((role) => (
                                        <Option key={role.roleId} value={role.roleId}>
                                            {role.roleName}
                                        </Option>
                                    ))}
                                </Select>
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item name="userStatus" label="状态" initialValue={1}>
                                <Select>
                                    <Option value={1}>启用</Option>
                                    <Option value={0}>禁用</Option>
                                </Select>
                            </Form.Item>
                        </Col>
                    </Row>
                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item
                                name="phone"
                                label="手机号"
                                rules={[
                                    {
                                        pattern: /^1[3-9]\d{9}$/,
                                        message: "请输入正确的11位手机号",
                                        whitespace: true
                                    }
                                ]}
                            >
                                <Input placeholder="请输入手机号" />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item
                                name="email"
                                label="邮箱"
                                rules={[
                                    {
                                        type: 'email',
                                        message: '请输入正确的邮箱地址',
                                    }
                                ]}
                            >
                                <Input placeholder="请输入邮箱" />
                            </Form.Item>
                        </Col>
                    </Row>
                </Form>
            </Modal>

            <Modal
                title={editingRole ? "编辑角色" : "新增角色"}
                open={roleModalVisible}
                onOk={handleAddRole}
                onCancel={() => {
                    setRoleModalVisible(false);
                    roleForm.resetFields();
                    setEditingRole(null);
                }}
                centered
                okText="保存"
                cancelText="取消"
            >
                <Form form={roleForm} layout="vertical" size="large">
                    <Form.Item
                        name="roleName"
                        label="角色名称"
                        rules={[{ required: true, message: "请输入角色名称" }]}
                    >
                        <Input placeholder="请输入角色名称" />
                    </Form.Item>
                    <Form.Item name="roleDesc" label="角色介绍">
                        <Input.TextArea placeholder="请输入角色介绍" rows={4} showCount maxLength={200} />
                    </Form.Item>
                </Form>
            </Modal>

            <Modal
                title="导入用户"
                open={uploadModalVisible}
                onCancel={() => setUploadModalVisible(false)}
                footer={[
                    <Button key="cancel" onClick={() => setUploadModalVisible(false)}>
                        取消
                    </Button>
                ]}
                centered
            >
                <div style={{ padding: 20 }}>
                    <p style={{ marginBottom: 20, color: '#666' }}>请选择Excel文件进行用户数据导入</p>
                    <Upload
                        name="file"
                        accept=".xlsx,.xls"
                        maxCount={1}
                        beforeUpload={handleImportUsers}
                        showUploadList={false}
                    >
                        <Button type="primary" icon={<UploadOutlined />} size="large">
                            选择文件
                        </Button>
                    </Upload>
                    <p style={{ marginTop: 20, fontSize: 12, color: '#999' }}>
                        提示：请确保Excel文件格式正确，包含用户名、账号、密码、角色ID、状态、手机号、邮箱等字段
                    </p>
                </div>
            </Modal>

            <Modal
                title="日志详情"
                open={detailModalVisible}
                onCancel={() => setDetailModalVisible(false)}
                footer={[
                    <Button key="close" onClick={() => setDetailModalVisible(false)}>
                        关闭
                    </Button>
                ]}
                width={800}
                centered
            >
                {currentLog && (
                    <div style={{ padding: 20 }}>
                        <Row gutter={[16, 16]}>
                            <Col span={12}>
                                <p><strong>日志ID：</strong>{currentLog.logId || '-'}</p>
                                <p><strong>操作人：</strong>{currentLog.operatorName || '-'}</p>
                                <p><strong>操作类型：</strong>{currentLog.operationType || '-'}</p>
                                <p><strong>操作时间：</strong>{currentLog.operationTime || '-'}</p>
                            </Col>
                            <Col span={12}>
                                <p><strong>IP地址：</strong>{currentLog.ip || '-'}</p>
                                <p><strong>UserAgent：</strong>{currentLog.userAgent || '-'}</p>
                                <p><strong>状态：</strong>
                                    <Tag color={currentLog.status === 1 ? "success" : "error"}>
                                        {currentLog.status === 1 ? "成功" : "失败"}
                                    </Tag>
                                </p>
                            </Col>
                        </Row>
                        <Divider orientation="left">操作内容</Divider>
                        <p>{currentLog.operationContent || '-'}</p>
                        <Divider orientation="left">请求参数</Divider>
                        <pre style={{ background: '#f5f5f5', padding: 12, borderRadius: 4, overflowX: 'auto' }}>
                            {JSON.stringify(currentLog.requestParams || {}, null, 2)}
                        </pre>
                        <Divider orientation="left">响应结果</Divider>
                        <pre style={{ background: '#f5f5f5', padding: 12, borderRadius: 4, overflowX: 'auto' }}>
                            {JSON.stringify(currentLog.responseResult || {}, null, 2)}
                        </pre>
                    </div>
                )}
            </Modal>
        </div>
    );
};

export default SystemAuth;