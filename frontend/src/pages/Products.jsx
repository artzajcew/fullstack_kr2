import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import apiClient from '../api/client'
import './Products.css'

function Products() {
    const [products, setProducts] = useState([])
    const [error, setError] = useState('')  // ← добавить
    const navigate = useNavigate()

    useEffect(() => {
        apiClient.get('/products').then(response => {
            setProducts(response.data)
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

    const handleClick = (productId) => {
        if (!isAuthenticated()) return
        navigate(`/products/${productId}`)
    }

    const editProduct = (productId) => {
        if (!isAuthenticated()) return
        navigate(`/products/${productId}/edit`)
    }

    const deleteProduct = async (productId) => {
        if (!isAuthenticated()) return
        
        if (window.confirm('Удалить товар?')) {
            try {
                await apiClient.delete(`/products/${productId}`)
                const response = await apiClient.get('/products')
                setProducts(response.data)
            } catch (error) {
                setError('Ошибка при удалении')
                setTimeout(() => setError(''), 3000)
            }
        }
    }

    return (
        <div className="products-container">
            <h2>Список товаров</h2>
            {error && <div className="error-message">{error}</div>}
            <button className="button-add-product" onClick={() => navigate('/products/add')}>+ Добавить товар</button>
            <div className="products-grid">
                {products.map((product) => (
                    <div key={product.id} className="product-card">
                        <img 
                            src={product.image_url || '/images/placeholder.jpg'} 
                            alt={product.title}
                            onError={(e) => { e.target.src = '/images/placeholder.jpg' }}
                        />
                        <h3>{product.title}</h3>
                        <p className="category">{product.category}</p>
                        <p className="description">{product.description}</p>
                        <p className="price">{product.price} ₽</p>
                        <div className="button-group">
                            <button className="button-see-more" onClick={() => handleClick(product.id)}>Подробнее</button>
                            <button className="button-edit" onClick={() => editProduct(product.id)}>Изменить</button>
                            <button className="button-delete" onClick={() => deleteProduct(product.id)}>Удалить</button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

export default Products