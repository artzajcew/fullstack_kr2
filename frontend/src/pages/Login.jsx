import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import apiClient from '../api/client'
import './Login.css'

function Login () {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const navigate = useNavigate()

    const handleSubmit = async (e) => {
        e.preventDefault()
        
        try {
            const response = await apiClient.post('/auth/login', {
                email: email,
                password: password
            })
            
            const { accessToken, refreshToken } = response.data
            localStorage.setItem('accessToken', accessToken)
            localStorage.setItem('refreshToken', refreshToken)
            
            navigate('/')
        } catch (error) {
            console.error('Ошибка входа:', error)
            alert('Неверный email или пароль')
        }
    }
    
    return (
        <div className='login-page'>
            <div className='container'>
            <h2>Вход</h2>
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
                    
                    <label>Пароль *</label>
                    <input
                        type="password"
                        name="password"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                    
                    <button type="submit">Войти</button>
                </div>
            </form>
        </div>
        </div>
    )
}

export default Login