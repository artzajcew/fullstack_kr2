import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import apiClient from '../api/client' 
import './Register.css'

function Register () {
    const [email, setEmail] = useState('')
    const [firstName, setFirstName] = useState('')
    const [lastName, setLastName] = useState('')
    const [password, setPassword] = useState('')
    const navigate = useNavigate()

    const handleSubmit = async (e) => {
        e.preventDefault()
        // Вот эта часть отправляет данные на сервер
        try {
            const response = await apiClient.post('/auth/register', {
                email: email,
                first_name: firstName,
                last_name: lastName,
                password: password
            })
        
            // Если всё ок — переходим на страницу входа
            navigate('/')
        } catch (error) {
            console.error('Ошибочка:', error)
        }
    }
    
    return (
        <div className='register-page'>
            <div className='container'>
            <h2>Регистрация</h2>
            <form className="form" onSubmit={handleSubmit}>
                <div className='inner-container'>
                    <label>Email *</label>
                    <input
                        type="email"
                        name="email"
                        placeholder="ivan@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                    <label>Имя *</label>
                    <input
                        type="text"
                        name="first_name"
                        placeholder="Иван"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        required
                    />
                    <label>Фамилия *</label>
                    <input
                        type="text"
                        name="last_name"
                        placeholder="Иванов"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        required
                    />
                    <label>пароль *</label>
                    <input
                        type="password"
                        name="password"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                    <button type="submit"> Зарегистрироваться </button>
                </div>
            </form>
        </div>
        </div>
    )
}

export default Register;