import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import apiClient from '../api/client'
import './UserDetail.css'

function UserDetail() {
    const { id } = useParams()
    const [user, setUser] = useState(null)
    const navigate = useNavigate()

    useEffect(() => {
        apiClient.get(`/users/${id}`).then(response => {
            setUser(response.data)
        })
    }, [id])

    if (!user) {
        return <div>Загрузка...</div>
    }

    return (
        <div className="user-detail-container">
            <button onClick={() => navigate('/users')}>← Назад</button>
            <img 
                src={user.image_url || '/images/userplaceholder.jpg'} 
                alt={user.first_name}
                onError={(e) => { e.target.src = '/images/userplaceholder.jpg' }}
                style={{ width: '100%', maxHeight: '400px', objectFit: 'cover', borderRadius: '15px', marginBottom: '20px' }}
            />
            <h1>{user.first_name} {user.last_name}</h1>
            <p>Email: {user.email}</p>
            <p style={{ color: 'rgb(100, 200, 255)', fontSize: '24px', fontWeight: 'bold' }}>Роль: {user.role}</p>
            <p>ID: {user.id}</p>
        </div>
    )
}

export default UserDetail
