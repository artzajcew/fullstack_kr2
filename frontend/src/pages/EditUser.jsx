import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import apiClient from '../api/client'
import './EditUser.css'

function EditUser() {
    const { id } = useParams()
    const [email, setEmail] = useState('')
    const [firstName, setFirstName] = useState('')
    const [lastName, setLastName] = useState('')
    const [role, setRole] = useState('')
    const navigate = useNavigate()

    useEffect(() => {
        apiClient.get(`/users/${id}`).then(response => {
            setEmail(response.data.email)
            setFirstName(response.data.first_name)
            setLastName(response.data.last_name)
            setRole(response.data.role)
        })
    }, [id])

    const handleSubmit = async (e) => {
        e.preventDefault()
        try {
            await apiClient.put(`/users/${id}`, {
                email: email,
                first_name: firstName,
                last_name: lastName,
                role: role
            })
            navigate('/users')
        } catch (error) {
            console.error('Ошибка:', error)
            alert('Ошибка при сохранении')
        }
    }

    return (
        <div className="edit-user-container">
            <h2>Редактирование пользователя</h2>
            <form onSubmit={handleSubmit}>
                <div className='inner-container'>
                    <label>Email</label>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                    <label>Имя</label>
                    <input
                        type="text"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        required
                    />
                    <label>Фамилия</label>
                    <input
                        type="text"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        required
                    />
                    <label>Роль</label>
                    <select
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                        required
                    >
                        <option value="user">User</option>
                        <option value="admin">Admin</option>
                        <option value="seller">Seller</option>
                    </select>
                    <button type="submit">Сохранить</button>
                </div>
            </form>
        </div>
    )
}

export default EditUser
