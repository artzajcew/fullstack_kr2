import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import apiClient from '../api/client'
import './AddProduct.css'

function AddProduct() {
    const [title, setTitle] = useState('')
    const [category, setCategory] = useState('')
    const [description, setDescription] = useState('')
    const [price, setPrice] = useState('')
    const navigate = useNavigate()

    const handleSubmit = async (e) => {
        e.preventDefault()
        try {
            await apiClient.post('/products', {
                title: title,
                category: category,
                description: description,
                price: Number(price)
            })
            navigate('/')
        } catch (error) {
            console.error('Ошибка:', error)
            alert('Ошибка при создании товара')
        }
    }

    return (
        <div className="add-product-container">
            <h2>Добавить новый товар</h2>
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
                    <button type="submit">Создать</button>
                </div>
            </form>
        </div>
    )
}

export default AddProduct
