import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import Register from './pages/Register'
import Login from './pages/Login'
import Products from './pages/Products'
import ProductDetail from './pages/ProductDetail'
import EditProduct from './pages/EditProduct'
import AddProduct from './pages/AddProduct'
import Users from './pages/Users'
import UserDetail from './pages/UserDetail'
import EditUser from './pages/EditUser'
import './App.css'

function App() {
    return (
    <BrowserRouter>
        <div>
        <nav className='navbar'>
            <Link className="nav-link" to="/">
                Товары
            </Link>
            <Link className="nav-link" to="/users">
                Пользователи
            </Link>
            <Link className="nav-link" to="/register">
                Регистрация
            </Link>
            <Link className="nav-link" to="/login">
                Вход
            </Link>
        </nav>
        
        <Routes>
            <Route path="/register" element={<Register />} />
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<Products />} />
            <Route path="/products/add" element={<AddProduct />} />
            <Route path="/products/:id/edit" element={<EditProduct />} />
            <Route path="/products/:id" element={<ProductDetail />} />
            <Route path="/users" element={<Users />} />
            <Route path="/users/:id/edit" element={<EditUser />} />
            <Route path="/users/:id" element={<UserDetail />} />
        </Routes>
        </div>
    </BrowserRouter>
    )
}

export default App