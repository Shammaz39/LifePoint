import { NavLink } from 'react-router-dom';
import { Home, List, BarChart2, Settings } from 'lucide-react';

export default function Navigation() {
    return (
        <nav className="bottom-nav">
            <NavLink
                to="/"
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                end
            >
                <Home />
                <span>Today</span>
            </NavLink>

            <NavLink
                to="/habits"
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
                <List />
                <span>Habits</span>
            </NavLink>

            <NavLink
                to="/insights"
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
                <BarChart2 />
                <span>Insights</span>
            </NavLink>

            <NavLink
                to="/settings"
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
                <Settings />
                <span>Settings</span>
            </NavLink>
        </nav>
    );
}
