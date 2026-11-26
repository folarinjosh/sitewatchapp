import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from 'recharts'


import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import API from '../services/api'

function WebsiteDetails() {
    // Get the website ID from the URL
    const { id } = useParams()

    // Navigate back to the dashboard
    const navigate = useNavigate()

    const [website, setWebsite] = useState(null)
    const [checks, setChecks] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    

    // Fetch website details and monitoring history
  
useEffect(() => {
    const fetchWebsiteDetails = async () => {
        try {
            const websitesResponse = await API.get('/websites')

            const selectedWebsite = websitesResponse.data.find(
                (website) => website._id === id
            )

            if (!selectedWebsite) {
                setError('Website not found.')
                return
            }

            setWebsite(selectedWebsite)

            const checksResponse = await API.get(`/websites/${id}/checks`)

            setChecks(checksResponse.data)

            setError('')

        } catch (error) {
            console.error('Error fetching website details:', error.message)
            setError('Failed to load website details.')
        } finally {
            setLoading(false)
        }
    }

    // Fetch immediately
    fetchWebsiteDetails()

    // Refresh every 30 seconds
    const interval = setInterval(() => {
        fetchWebsiteDetails()
    }, 30000)

    // Stop refreshing when leaving this page
    return () => clearInterval(interval)

}, [id])


    if (loading) {
        return <div className="loading">Loading website details...</div>
    }

    if (error) {
        return (
            <div className="dashboard">
                <h2>{error}</h2>
                <button onClick={() => navigate('/')}>
                    Back to Dashboard
                </button>
            </div>
        )
    }
     
    const chartData = [...checks]
    .reverse()
    .map((check) => ({
        time: new Date(check.checkedAt).toLocaleTimeString(),
        responseTime: check.responseTime
    }))
    .filter((check) => check.responseTime !== null)
    return (



        <div className="dashboard">

            <button 
            className="back-button"
            onClick={() => navigate('/')}>
                Back to Dashboard
            </button>

            <h1>{website.name}</h1>

            <p>
                <a href={website.url} target="_blank" rel="noopener noreferrer">
                    {website.url}
                </a>
            </p>

            <div className="dashboard-stats">

                <div className="stat-card">
                    <h3>Current Status</h3>
                    <h2>{website.status}</h2>
                </div>

                <div className="stat-card">
                    <h3>Response Time</h3>
                    <h2>
                        {website.responseTime !== null
                            ? `${website.responseTime} ms`
                            : 'Not checked'}
                    </h2>
                </div>

                <div className="stat-card">
                    <h3>Total Checks</h3>
                    <h2>{checks.length}</h2>
                </div>

            </div>


        

            {/* Response Time Chart */}
            <div className="chart-section">

                <h2>Response Time History</h2>

                {chartData.length === 0 ? (
                    <p>No response-time data available yet.</p>
                ) : (
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" />

                            <XAxis dataKey="time" />

                            <YAxis
                                label={{
                                    value: 'Response Time (ms)',
                                    angle: -90,
                                    position: 'insideLeft'
                                }}
                            />

                            <Tooltip />

                            <Line
                                type="monotone"
                                dataKey="responseTime"
                                stroke="#2563eb"
                                strokeWidth={2}
                                dot={false}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                )}

            </div>

            {/* Monitoring History */}
           
            <div className="websites-section">

                <h2>Monitoring History</h2>

                {checks.length === 0 ? (
                    <p>No monitoring history available yet.</p>
                ) : (
                    checks.map((check) => (

                        <div className="website-card" key={check._id}>

                            <p>
                                Status:{' '}
                                <span className={`status ${check.status}`}>
                                    {check.status}
                                </span>
                            </p>

                            <p>
                                Response Time:{' '}
                                {check.responseTime !== null
                                    ? `${check.responseTime} ms`
                                    : 'Unavailable'}
                            </p>

                            <p>
                                Status Code: {check.statusCode ?? 'N/A'}
                            </p>

                            <p>
                                Checked At:{' '}
                                {new Date(check.checkedAt).toLocaleString()}
                            </p>

                        </div>

                    ))
                )}

            </div>

        </div>
    )
}

export default WebsiteDetails
