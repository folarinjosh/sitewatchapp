
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import Dashboard from './pages/Dashboard'
import WebsiteDetails from './pages/WebsiteDetails'

function App() {
    return (
        <BrowserRouter>
            <Routes>

                <Route path="/" element={<Dashboard />} />

                <Route path="/websites/:id" element={<WebsiteDetails />} />

            </Routes>
        </BrowserRouter>
    )
}

export default App
