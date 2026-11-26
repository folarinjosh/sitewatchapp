import { useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import API from '../services/api'

function Dashboard() {
    const [websites, setWebsites] = useState([])
    const [loading, setLoading] = useState(true)


    //state declarations
    const [name, setName] = useState('')
    const [url, setUrl] = useState('')
    const [adding, setAdding] = useState(false)
    const [message, setMessage] = useState('')
    const [bulkInput, setBulkInput] = useState('')
    const [bulkMessage, setBulkMessage] = useState('')

    const navigate = useNavigate()

    // Fetch all websites
    const fetchWebsites = async () => {
        try {
            const response = await API.get('/websites')
            setWebsites(response.data)
        } catch (error) {
            console.error('Error fetching websites:', error.message)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
    // Fetch websites immediately
    fetchWebsites()

    // Refresh website information every 30 seconds
    const interval = setInterval(() => {
        fetchWebsites()
    }, 30000)

    // Clear the interval when leaving the dashboard
    return () => clearInterval(interval)

}, [])

    // Add a new website
    const handleAddWebsite = async (e) => {
        e.preventDefault()

        setAdding(true)
        setMessage('')

        try {
            await API.post('/websites', { name, url })

            setName('')
            setUrl('')
            setMessage('Website added successfully!')

            await fetchWebsites()

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                'Failed to add website. Please try again.'
            )
        } finally {
            setAdding(false)
        }
    }


 const handleBulkAdd = async (e) => {
    e.preventDefault()

    try {
        const websites = bulkInput
            .split('\n')
            .map((line) => {
                const [name, url] = line.split(',').map((item) => item.trim())

                return { name, url }
            })
            .filter((website) => website.name && website.url)

        if (websites.length === 0) {
            setBulkMessage('Please enter valid website names and URLs.')
            return
        }

        const response = await API.post('/websites/bulk', { websites })

        const successful = response.data.results.filter(
            (item) => item.status === 'success'
        ).length

        const failed = response.data.results.length - successful

        setBulkMessage(
            `${successful} websites added successfully. ${failed} failed.`
        )

        setBulkInput('')
        fetchWebsites()

    } catch (error) {
        console.error('Bulk add error:', error.message)
        setBulkMessage('Failed to add websites.')
    }
}   


// Delete a website
const handleDeleteWebsite = async (id) => {
    const confirmed = window.confirm(
        'Are you sure you want to delete this website?'
    )

    if (!confirmed) return

    try {
        await API.delete(`/websites/${id}`)

        // Remove the deleted website from the dashboard
        setWebsites((prevWebsites) =>
            prevWebsites.filter((website) => website._id !== id)
        )

        setMessage('Website deleted successfully!')

    } catch (error) {
        console.error('Error deleting website:', error.message)

        setMessage('Failed to delete website.')
    }
}




    // Dashboard statistics
    const totalWebsites = websites.length

    const onlineWebsites = websites.filter(
        (website) => website.status === 'online'
    ).length

    const offlineWebsites = websites.filter(
        (website) => website.status === 'offline'
    ).length

    const websitesWithResponseTime = websites.filter(
        (website) => typeof website.responseTime === 'number'
    )

    const averageResponseTime = websitesWithResponseTime.length
        ? Math.round(
            websitesWithResponseTime.reduce(
                (total, website) => total + website.responseTime, 0
            ) / websitesWithResponseTime.length
        )
        : 0

    if (loading) {
        return <div className="loading">Loading dashboard...</div>
    }

    return (
        <div className="dashboard">

            <h1>SiteWatch Dashboard</h1>

            <p className="dashboard-subtitle">
                Monitor your websites and track their performance.
            </p>

            {/* Add Website Form */}
            <div className="add-website-section">

                <h2>Add New Website to Monitor.</h2>

                <form onSubmit={handleAddWebsite}>

                    <input
                        type="text"
                        placeholder="Website name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                    />

                    <input
                        type="url"
                        placeholder="https://example.com"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        required
                    />

                    <button type="submit" disabled={adding}>
                        {adding ? 'Adding...' : 'Add Website'}
                    </button>

                </form>

                {message && <p className="form-message">{message}</p>}

            </div>

             {/* add multiple websites form */}

<div className="bulk-add-section">
    <h2>Add more than one Website. (Bulk)</h2>

    <p>
        Add multiple websites at once. Enter one website per line.
        Separate the name and URL with a comma.
    </p>

    <form onSubmit={handleBulkAdd}>
        <textarea
            value={bulkInput}
            onChange={(e) => setBulkInput(e.target.value)}
            placeholder={`Google, https://google.com
GitHub, https://github.com
Facebook, https://facebook.com`}
            rows="6"
        />

        <button type="submit">
            Bulk Add Websites
        </button>
    </form>

    {bulkMessage && (
        <p className="bulk-message">{bulkMessage}</p>
    )}
</div>



            {/* Dashboard Summary Cards */}
            <div className="dashboard-stats">

                <div className="stat-card">
                    <h3>Total Websites</h3>
                    <h2>{totalWebsites}</h2>
                </div>

                <div className="stat-card">
                    <h3>Online</h3>
                    <h2>{onlineWebsites}</h2>
                </div>

                <div className="stat-card">
                    <h3>Offline</h3>
                    <h2>{offlineWebsites}</h2>
                </div>

                <div className="stat-card">
                    <h3>Average Response Time</h3>
                    <h2>{averageResponseTime} ms</h2>
                </div>

            </div>

            {/* Monitored Websites */}

            <div className="websites-section">

                <h2>Monitored Websites ({totalWebsites})</h2>

                {websites.length === 0 ? (
                    <p>No websites added yet.</p>
                ) : (
                    websites.map((website) => (

                        <div
    className="website-card"
    key={website._id}
    onClick={() => navigate(`/websites/${website._id}`)}
>

                            <h3>{website.name}</h3>

                            <a
                                href={website.url}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                {website.url}
                            </a>

                            <p>
                                Status:{' '}
                                <span className={`status ${website.status}`}>
                                    {website.status}
                                </span>
                            </p>

                            <p>
                                Response Time:{' '}
                                {website.responseTime !== null
                                    ? `${website.responseTime} ms`
                                    : 'Not checked yet'}
                            </p>

                             <button
                         className="delete-button"
                         onClick={(e) => {
                            e.stopPropagation()
                          handleDeleteWebsite(website._id)
                          }}>
                               Delete Website
                          </button>

                        </div>

                    ))
                )}

            </div>

        </div>
    )
}

export default Dashboard
