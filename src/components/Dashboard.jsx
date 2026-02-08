import { useAuth } from '../context/AuthContext'
import ActivityList from './ActivityList'
import HistoryChart from './HistoryChart'

export default function Dashboard() {
    const { signOut, user } = useAuth()

    return (
        <div className="dashboard">
            <header>
                <h2>LifePoint</h2>
                <div className="user-controls">
                    <span className="user-email">{user.email}</span>
                    <button className="button secondary small" onClick={() => signOut()}>Sign Out</button>
                </div>
            </header>
            <main>
                <ActivityList />
                <HistoryChart />
            </main>
        </div>
    )
}
