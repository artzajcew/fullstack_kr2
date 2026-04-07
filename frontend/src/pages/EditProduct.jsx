import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import apiClient from '../api/client'
import './EditProduct.css'

function EditProducts() {
    const { id } = useParams()  // получаем ID товара из URL
    const [title, setTitle] = useState('')
    const [category, setCategory] = useState('')
    const [description, setDescription] = useState('')
    const [price, setPrice] = useState('')
    const navigate = useNavigate()

    // Загружаем данные товара при открытии страницы
    useEffect(() => {
        apiClient.get(`/products/${id}`).then(response => {
            setTitle(response.data.title)
            setCategory(response.data.category)
            setDescription(response.data.description)
            setPrice(response.data.price)
        })
    }, [id])

    const handleSubmit = async (e) => {
        e.preventDefault()
        try {
            await apiClient.put(`/products/${id}`, {
                title: title,
                category: category,
                description: description,
                price: Number(price)
            })
            navigate('/')
        } catch (error) {
            console.error('Ошибочка:', error)
            alert('Ошибка при сохранении')
        }
    }

    return (
        <div className="edit-product-container">
            <h2>Редактирование товара</h2>
            <form onSubmit={handleSubmit}>
                <div className='inner-container'>
                    <label>Название</label>
                    <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        required
                    />
                    <label>Категория</label>
                    <input
                        type="text"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        required
                    />
                    <label>Описание</label>
                    <input
                        type="text"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        required
                    />
                    <label>Цена</label>
                    <input
                        type="number"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        required
                    />
                    <button type="submit">Сохранить</button>
                </div>
            </form>
        </div>
    )
}

export default EditProducts