import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import apiClient from '../api/client'
import './Users.css'

function Users() {
    const [users, setUsers] = useState([])
    const [error, setError] = useState('')
    const navigate = useNavigate()

    useEffect(() => {
        apiClient.get('/users').then(response => {
            setUsers(response.data)
        })
    }, [])

    const isAuthenticated = () => {
        const token = localStorage.getItem('accessToken')
        if (!token) {
            setError('Пожалуйста, войдите в систему для выполнения этого действия')
            setTimeout(() => setError(''), 3000)  // сообщение исчезнет через 3 секунды
            navigate('/login')
            return false
        }
        return true
    }

    const handleClick = (userId) => {
        if (!isAuthenticated()) return
        navigate(`/users/${userId}`)
    }

    const editUser = (userId) => {
        if (!isAuthenticated()) return
        navigate(`/users/${userId}/edit`)
    }

    const deleteUser = async (userId) => {
        if (!isAuthenticated()) return
        
        if (window.confirm('Удалить пользователя?')) {
            try {
                await apiClient.delete(`/users/${userId}`)
                const response = await apiClient.get('/users')
                setUsers(response.data)
            } catch (error) {
                setError('Ошибка при удалении')
                setTimeout(() => setError(''), 3000)
            }
        }
    }

    return (
        <div className="users-container">
            <h2>Список пользователей</h2>
            {error && <div className="error-message">{error}</div>}  {/* ← добавить */}
            <div className="users-grid">
                {users.map((user) => (
                    <div key={user.id} className="user-card">
                        <img 
                            src={user.image_url || '/images/userplaceholder.jpg'} 
                            alt={user.title}
                            onError={(e) => { e.target.src = '/images/userplaceholder.jpg' }}
                        />
                        <h3>{user.first_name}</h3>
                        <p className="фамилия">{user.last_name}</p>
                        <p className="email">{user.email}</p>
                        <p className="role">{user.role}</p>
                        <div className="button-group">
                            <button className="button-see-more" onClick={() => handleClick(user.id)}>Подробнее</button>
                            <button className="button-edit" onClick={() => editUser(user.id)}>Изменить</button>
                            <button className="button-delete" onClick={() => deleteUser(user.id)}>Удалить</button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

export default Users