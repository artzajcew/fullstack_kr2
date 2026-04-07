import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import apiClient from '../api/client'
import './ProductDetail.css'

function ProductDetail() {
    const { id } = useParams()  // получаем id из URL
    const [product, setProduct] = useState(null)
    const navigate = useNavigate()

    useEffect(() => {
        apiClient.get(`/products/${id}`).then(response => {
            setProduct(response.data)
        })
    }, [id])

    if (!product) {
        return <div>Загрузка...</div>
    }

    return (
        <div className="product-detail-container">
            <button onClick={() => navigate('/')}>← Назад</button>
            <img 
                src={product.image_url || '/images/placeholder.jpg'} 
                alt={product.title}
                onError={(e) => { e.target.src = '/images/placeholder.jpg' }}
                style={{ width: '100%', maxHeight: '400px', objectFit: 'cover', borderRadius: '15px', marginBottom: '20px' }}
            />
            <h1>{product.title}</h1>
            <p>Категория: {product.category}</p>
            <p style={{ color: 'rgb(100, 200, 255)', fontSize: '24px', fontWeight: 'bold' }}>Цена: {product.price} ₽</p>
            <p>Описание: {product.description}</p>
        </div>
    )
}

export default ProductDetail