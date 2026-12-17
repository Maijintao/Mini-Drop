// ============================================================
// App.js — React 主组件
// ============================================================
// 职责：
//   1. 应用启动时检查登录态（调 /api/v1/auth/check）
//   2. 未登录 → 显示登录页
//   3. 已登录 → 显示顶部导航（含用户名）+ 页面路由
//
// 页面路由：
//   /                → HomePage（主机/服务 Dashboard）
//   /hosts/:targetId → HostDetailPage（主机内性能中心）
//   /tasks           → TaskListPage（兼容：全部任务）
//   /task/result     → TaskResultPage（任务详情 + 火焰图）
//   /login           → LoginPage（登录页）
// ============================================================

import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { auth, users } from './api';
import HomePage from './pages/HomePage';
import TaskListPage from './pages/TaskListPage';
import TaskResultPage from './pages/TaskResultPage';
import TimelinePage from './pages/TimelinePage';
import ScheduleDetailPage from './pages/ScheduleDetailPage';
import TaskDiffPage from './pages/TaskDiffPage';
import LoginPage from './pages/LoginPage';
import ProfilesPage from './pages/ProfilesPage';
import HostDetailPage from './pages/HostDetailPage';
import ContinuousSessionDetailPage from './pages/ContinuousSessionDetailPage';

// ============================================================
// CSS 样式
// ============================================================
const styles = {
    header: {
        background: '#FFFFFF',
        color: '#1C1A17',
        padding: '14px 28px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottom: '1px solid rgba(28, 26, 23, 0.10)',
    },
    brandRow: { display: 'flex', alignItems: 'center', gap: 10 },
    brandText: { display: 'flex', alignItems: 'baseline', gap: 10 },
    nav: { display: 'flex', gap: 18, alignItems: 'center' },
    navLink: { color: '#524C43', textDecoration: 'none', fontSize: 14, fontWeight: 500 },
    userInfo: {
        color: '#1C1A17',
        fontSize: 13,
        fontWeight: 500,
        display: 'inline-flex',
        alignItems: 'center',
        gap: 7,
        padding: '4px 10px',
        borderRadius: 999,
        background: '#F3EFE6',
        border: '1px solid rgba(28, 26, 23, 0.08)',
    },
    userDot: {
        width: 7,
        height: 7,
        borderRadius: '50%',
        background: '#2E6F5E',
        display: 'inline-block',
    },
    logoutBtn: {
        background: '#FFFFFF',
        color: '#524C43',
        border: '1px solid rgba(28, 26, 23, 0.16)',
        padding: '5px 12px',
        borderRadius: 6,
        cursor: 'pointer',
        fontSize: 12,
        fontWeight: 500,
    },
    loadingScreen: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        background: '#FAF9F6',
        color: '#766E64',
        fontSize: 15,
    },
};

function BrandMark() {
    return (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect x="2" y="2" width="20" height="20" rx="5" fill="#1C1A17" />
            <path d="M6.5 14.5L9.5 11L12.5 13.5L17.5 7.5" stroke="#FAF9F6" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="17.5" cy="7.5" r="1.5" fill="#E05A47" />
        </svg>
    );
}

// ============================================================
// App — 最外层组件
// ============================================================
export default function App() {
    const [authChecking, setAuthChecking] = useState(true);  // 是否正在检查登录态
    const [isLoggedIn, setIsLoggedIn] = useState(false);    // 是否已登录
    const [userName, setUserName] = useState('');            // 当前用户名
    const [userUid, setUserUid] = useState('');             // 当前用户 UID
    const navigate = useNavigate();

    // 应用启动时检查登录态
    useEffect(() => {
        checkAuth();
    }, []);

    const checkAuth = async () => {
        try {
            // 先调 auth/check 检查 cookie 是否有效
            const authRes = await auth.check();
            if (authRes.code === 0 && authRes.data) {
                // 再获取用户详细信息
                try {
                    const userRes = await users.current();
                    if (userRes.code === 0 && userRes.data) {
                        setUserName(userRes.data.user_name || userRes.data.name || '未知用户');
                        setUserUid(userRes.data.uid || '');
                    }
                } catch (e) {
                    // 用户接口失败不阻断登录
                    setUserName(authRes.data.user_name || '用户');
                    setUserUid(authRes.data.uid || '');
                }
                setIsLoggedIn(true);
            } else {
                setIsLoggedIn(false);
            }
        } catch (err) {
            // 后端不可达或 401 → 未登录
            console.log('鉴权检查失败:', err.message);
            setIsLoggedIn(false);
        } finally {
            setAuthChecking(false); // 标记检查完成
        }
    };

    // 登录成功后的回调（由 LoginPage 在写入 cookie 后触发）
    const handleLoginSuccess = (name, uid) => {
        setUserName(name);
        setUserUid(uid);
        setIsLoggedIn(true);
    };

    // 退出登录
    const handleLogout = () => {
        // 清除 cookie
        document.cookie = 'drop_user_uid=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/';
        document.cookie = 'drop_user_name=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/';
        setIsLoggedIn(false);
        navigate('/login');
    };

    // 鉴权检查中 → 显示加载页
    if (authChecking) {
        return <div style={styles.loadingScreen}>正在验证登录状态...</div>;
    }

    // 未登录 → 只渲染登录页
    if (!isLoggedIn) {
        return (
            <div style={{ minHeight: '100vh', background: '#FAF9F6' }}>
                <Routes>
                    <Route path="*" element={<LoginPage onLoginSuccess={handleLoginSuccess} />} />
                </Routes>
            </div>
        );
    }

    // 已登录 → 渲染完整布局
    return (
        <div style={{ minHeight: '100vh', background: '#FAF9F6', color: '#1C1A17' }}>
            {/* 顶部导航栏 */}
            <header className="app-header" style={styles.header}>
                <div style={styles.brandRow}>
                    <BrandMark />
                    <div style={styles.brandText}>
                        <h1 style={{ margin: 0, fontSize: 18, fontWeight: 700, letterSpacing: '-0.02em', color: '#1C1A17' }}>Mini-Drop</h1>
                        <span style={{ fontSize: 12, color: '#766E64' }}>性能分析平台</span>
                    </div>
                </div>
                <nav className="app-nav" style={styles.nav}>
                    <Link to="/" style={styles.navLink}>首页</Link>
                    <span style={{ color: 'rgba(28, 26, 23, 0.16)' }}>|</span>
                    <span style={styles.userInfo}>
                        <span style={styles.userDot} />
                        {userName}
                    </span>
                    <button style={styles.logoutBtn} onClick={handleLogout}>退出</button>
                </nav>
            </header>

            {/* URL 路由 */}
            <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/hosts/:targetId" element={<HostDetailPage />} />
				<Route path="/hosts/:targetId/continuous/:sid" element={<ContinuousSessionDetailPage />} />
				<Route path="/continuous/sessions/:sid" element={<ContinuousSessionDetailPage />} />
				<Route path="/hosts/:targetId/schedules/:sid" element={<ScheduleDetailPage />} />
				<Route path="/schedules/:sid" element={<ScheduleDetailPage />} />
                <Route path="/tasks" element={<TaskListPage />} />
                <Route path="/profiles" element={<ProfilesPage />} />
                <Route path="/task/result" element={<TaskResultPage />} />
                <Route path="/timeline" element={<TimelinePage />} />
                <Route path="/task/diff" element={<TaskDiffPage />} />
                <Route path="/login" element={<LoginPage onLoginSuccess={handleLoginSuccess} />} />
            </Routes>
        </div>
    );
}
