import React from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  BookOpen,
  Compass,
  Feather,
  GitCompareArrows,
  Home,
  Library,
  Moon,
  NotebookPen,
  Search,
  ShieldCheck,
  ShieldOff,
  Sun,
} from 'lucide-react';
import { useReader } from '../context/ReaderContext';

export const Layout: React.FC = () => {
  const { state, toggleStrictSpoilerGuard, setTheme } = useReader();

  const cycleTheme = () => {
    const order = ['light', 'sepia', 'dark'] as const;
    const next = order[(order.indexOf(state.theme) + 1) % order.length];
    setTheme(next);
  };

  return (
    <div className="app-shell">
      <header className="top-header">
        <div className="top-header-inner">
          <Link to="/" className="brand-link">
            <span className="brand-mark" aria-hidden="true">
              文
            </span>
            <span className="brand-text">
              <span className="brand-title">世界名著精读学院</span>
              <span className="brand-sub">World Literature Academy</span>
            </span>
          </Link>

          <nav className="desktop-nav" aria-label="主导航">
            <NavLink to="/" end>
              书房
            </NavLink>
            <NavLink to="/books">名著书库</NavLink>
            <NavLink to="/timeline">文学史</NavLink>
            <NavLink to="/authors">作家</NavLink>
            <NavLink to="/movements">流派</NavLink>
            <NavLink to="/lists">书单</NavLink>
            <NavLink to="/compare">对比</NavLink>
            <NavLink to="/diary">笔记与日记</NavLink>
          </nav>

          <div className="header-actions">
            <button
              type="button"
              onClick={toggleStrictSpoilerGuard}
              className={`shield-pill ${state.strictSpoilerGuard ? 'on' : 'off'}`}
              title={
                state.strictSpoilerGuard
                  ? '严格防剧透已开启：按阅读进度解锁剧情、命运与搜索结果'
                  : '严格防剧透已关闭：全站展示完整解析（点击重新开启保护）'
              }
            >
              {state.strictSpoilerGuard ? <ShieldCheck size={15} /> : <ShieldOff size={15} />}
              <span>{state.strictSpoilerGuard ? '防剧透开' : '防剧透关'}</span>
            </button>

            <Link to="/search" className="icon-btn" aria-label="全局搜索" title="全局搜索">
              <Search size={17} />
            </Link>

            <button
              type="button"
              onClick={cycleTheme}
              className="icon-btn"
              aria-label="切换阅读主题（浅色/羊皮纸/深色）"
              title={`当前主题：${state.theme === 'light' ? '纸墨浅色' : state.theme === 'sepia' ? '古典羊皮纸' : '夜间护眼'}`}
            >
              {state.theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </button>
          </div>
        </div>
      </header>

      <main className="main-container">
        <Outlet />
      </main>

      <nav className="mobile-nav" aria-label="移动端底部导航">
        <div className="mobile-nav-grid">
          <NavLink to="/" end>
            <Home size={19} />
            <span>书房</span>
          </NavLink>
          <NavLink to="/books">
            <Library size={19} />
            <span>书库</span>
          </NavLink>
          <NavLink to="/timeline">
            <Compass size={19} />
            <span>文学史</span>
          </NavLink>
          <NavLink to="/compare">
            <GitCompareArrows size={19} />
            <span>对比</span>
          </NavLink>
          <NavLink to="/diary">
            <NotebookPen size={19} />
            <span>日记</span>
          </NavLink>
        </div>
      </nav>
    </div>
  );
};

export const QuickSubNav: React.FC = () => (
  <div className="chip-row" style={{ marginBottom: 18 }}>
    <Link to="/books" className="chip-btn row-center">
      <BookOpen size={14} /> 52部经典
    </Link>
    <Link to="/authors" className="chip-btn row-center">
      <Feather size={14} /> 作家库
    </Link>
    <Link to="/movements" className="chip-btn">
      文学流派
    </Link>
    <Link to="/lists" className="chip-btn">
      精读书单
    </Link>
    <Link to="/timeline" className="chip-btn">
      世界文学史
    </Link>
  </div>
);
