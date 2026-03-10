import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from 'react'
import './App.css'

type Product = {
  id: number
  brand: string
  type: string
  stock: number
  price: number
  description: string
}

type ApiResponse<T> = {
  success: boolean
  message: string
  data: T
}

type ProductForm = {
  brand: string
  type: string
  stock: string
  price: string
  description: string
}

const initialForm: ProductForm = {
  brand: '',
  type: '',
  stock: '',
  price: '',
  description: '',
}

const API_BASE_URL = 'http://localhost:8080/api/products'

function App() {
  const [products, setProducts] = useState<Product[]>([])
  const [formData, setFormData] = useState<ProductForm>(initialForm)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [searchBrand, setSearchBrand] = useState('')
  const [searchType, setSearchType] = useState('')
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [detailProduct, setDetailProduct] = useState<Product | null>(null)

  const isEditing = editingId !== null

  const currencyFormatter = useMemo(
    () =>
      new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
      }),
    [],
  )

  const decimalFormatter = useMemo(
    () =>
      new Intl.NumberFormat('id-ID', {
        maximumFractionDigits: 0,
      }),
    [],
  )

  useEffect(() => {
    loadProducts()
  }, [])

  const loadProducts = async (
    filters?: { brand?: string; type?: string },
    options?: { silent?: boolean },
  ) => {
    setLoading(true)
    if (!options?.silent) {
      setStatus(null)
    }

    try {
      const brandFilter = filters?.brand ?? searchBrand
      const typeFilter = filters?.type ?? searchType
      const params = new URLSearchParams()

      if (brandFilter && brandFilter.trim().length > 0) {
        params.append('brand', brandFilter.trim())
      }
      if (typeFilter && typeFilter.trim().length > 0) {
        params.append('type', typeFilter.trim())
      }

      const endpoint = params.toString()
        ? `${API_BASE_URL}/search?${params.toString()}`
        : API_BASE_URL

      const response = await fetch(endpoint)
      const body: ApiResponse<Product[]> = await response.json()

      if (!response.ok || !body.success) {
        throw new Error(body.message ?? 'Failed to fetch products')
      }

      setProducts(Array.isArray(body.data) ? body.data : [])

      if (!options?.silent) {
        setStatus({ type: 'success', text: body.message ?? 'Products loaded' })
      }
    } catch (error) {
      const text = error instanceof Error ? error.message : 'Unexpected error'
      setStatus({ type: 'error', text })
    } finally {
      setLoading(false)
    }
  }

  const formatPriceInput = (value: string) => {
    if (!value) return ''
    const numericValue = Number(value)
    if (Number.isNaN(numericValue)) return ''
    return decimalFormatter.format(numericValue)
  }

  const handleInputChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target

    if (name === 'price') {
      const digitsOnly = value.replace(/[^\d]/g, '')
      setFormData((prev) => ({ ...prev, price: digitsOnly }))
      return
    }

    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const resetForm = () => {
    setEditingId(null)
    setFormData(initialForm)
  }

  const startEdit = (product: Product) => {
    const priceDigits =
      product.price !== null && product.price !== undefined
        ? product.price.toString().replace(/[^\d]/g, '')
        : ''

    setEditingId(product.id)
    setFormData({
      brand: product.brand ?? '',
      type: product.type ?? '',
      stock: product.stock?.toString() ?? '',
      price: priceDigits,
      description: product.description ?? '',
    })
  }

  const toPayload = (input: ProductForm) => ({
    brand: input.brand.trim(),
    type: input.type.trim(),
    stock: Number.parseInt(input.stock, 10) || 0,
    price: Number(input.price) || 0,
    description: input.description.trim(),
  })

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const payload = toPayload(formData)
    const url = isEditing ? `${API_BASE_URL}/${editingId}` : API_BASE_URL
    const method = isEditing ? 'PUT' : 'POST'

    try {
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const body: ApiResponse<Product> = await response.json()

      if (!response.ok || !body.success) {
        throw new Error(body.message ?? 'Failed to save product')
      }

      setStatus({
        type: 'success',
        text: body.message ?? `Product ${isEditing ? 'updated' : 'created'} successfully`,
      })
      resetForm()
      await loadProducts({ brand: searchBrand, type: searchType }, { silent: true })
    } catch (error) {
      const text = error instanceof Error ? error.message : 'Unexpected error'
      setStatus({ type: 'error', text })
    }
  }

  const handleDelete = async (id: number) => {
    const confirmation = window.confirm('Hapus produk ini?')
    if (!confirmation) {
      return
    }

    try {
      const response = await fetch(`${API_BASE_URL}/${id}`, { method: 'DELETE' })
      const body: ApiResponse<null> = await response.json()

      if (!response.ok || !body.success) {
        throw new Error(body.message ?? 'Failed to delete product')
      }

      setStatus({ type: 'success', text: body.message ?? 'Product deleted successfully' })
      if (editingId === id) {
        resetForm()
      }
      await loadProducts({ brand: searchBrand, type: searchType }, { silent: true })
    } catch (error) {
      const text = error instanceof Error ? error.message : 'Unexpected error'
      setStatus({ type: 'error', text })
    }
  }

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    loadProducts({ brand: searchBrand, type: searchType })
  }

  const handleClearSearch = () => {
    setSearchBrand('')
    setSearchType('')
    loadProducts({ brand: '', type: '' })
  }

  const openDetailModal = (product: Product) => {
    setDetailProduct(product)
  }

  const closeDetailModal = () => {
    setDetailProduct(null)
  }

  return (
    <div className="app">
      <header>
        <h1>Product Inventory</h1>
      </header>

      <section className="panel">
        <form className="search-form" onSubmit={handleSearch}>
          <div className="search-fields">
            <input
              type="text"
              placeholder="Cari berdasarkan brand..."
              value={searchBrand}
              onChange={(event) => setSearchBrand(event.target.value)}
            />
            <input
              type="text"
              placeholder="Cari berdasarkan type..."
              value={searchType}
              onChange={(event) => setSearchType(event.target.value)}
            />
          </div>
          <div className="search-actions">
            <button type="submit" disabled={loading}>
              Search
            </button>
            <button type="button" onClick={handleClearSearch} disabled={loading}>
              Reset
            </button>
          </div>
        </form>
      </section>

      {status && (
        <div className={`status ${status.type}`} role="status" aria-live="polite">
          <span>{status.text}</span>
          <button type="button" className="link small" onClick={() => setStatus(null)}>
            Tutup
          </button>
        </div>
      )}

      <section className="layout">
        <form className="product-form" onSubmit={handleSubmit}>
          <div className="form-header">
            <h2>{isEditing ? 'Edit Product' : 'Tambah Product'}</h2>
            {isEditing && (
              <button type="button" className="link" onClick={resetForm}>
                Batalkan edit
              </button>
            )}
          </div>

          <label>
            Brand
            <input
              name="brand"
              type="text"
              value={formData.brand}
              onChange={handleInputChange}
              placeholder="Contoh: Toyota"
              required
            />
          </label>

          <label>
            Type
            <input
              name="type"
              type="text"
              value={formData.type}
              onChange={handleInputChange}
              placeholder="Contoh: MPV"
              required
            />
          </label>

          <div className="inline-fields">
            <label>
              Stock
              <input
                name="stock"
                type="number"
                min={0}
                value={formData.stock}
                onChange={handleInputChange}
                required
              />
            </label>
            <label>
              Price (IDR)
              <input
                name="price"
                type="text"
                inputMode="numeric"
                value={formData.price ? formatPriceInput(formData.price) : ''}
                onChange={handleInputChange}
                required
              />
            </label>
          </div>

          <label>
            Description
            <textarea
              name="description"
              rows={4}
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Tuliskan detail singkat produk..."
            />
          </label>

          <div className="form-actions">
            <button type="submit" disabled={loading}>
              {isEditing ? 'Update' : 'Create'}
            </button>
            <button type="button" onClick={resetForm} disabled={loading}>
              Clear
            </button>
          </div>
        </form>

        <div className="product-list">
          <div className="list-header">
            <h2>Daftar Produk</h2>
            <button
              type="button"
              className="ghost"
              onClick={() => loadProducts({ brand: searchBrand, type: searchType })}
              disabled={loading}
            >
              Refresh
            </button>
          </div>

          {loading && products.length === 0 ? (
            <p className="muted">Loading...</p>
          ) : products.length === 0 ? (
            <p className="muted">Belum ada produk.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Brand</th>
                  <th>Type</th>
                  <th>Stock</th>
                  <th>Price</th>
                  <th>Description</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id}>
                    <td>{product.brand}</td>
                    <td>{product.type}</td>
                    <td>{product.stock ?? 0}</td>
                    <td>{currencyFormatter.format(product.price ?? 0)}</td>
                    <td className="description-cell">{product.description || '-'}</td>
                    <td>
                      <div className="actions">
                        <button type="button" className="secondary" onClick={() => openDetailModal(product)}>
                          Detail
                        </button>
                        <button type="button" onClick={() => startEdit(product)}>
                          Edit
                        </button>
                        <button type="button" className="danger" onClick={() => handleDelete(product.id)}>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      {detailProduct && (
        <div className="modal-overlay" role="dialog" aria-modal="true">
          <div className="modal-card">
            <div className="modal-header">
              <div>
                <p className="modal-subtitle">Product Detail</p>
                <h3>{detailProduct.brand}</h3>
              </div>
              <button type="button" className="link" onClick={closeDetailModal}>
                Close
              </button>
            </div>

            <div className="modal-content">
              <div>
                <span className="modal-label">Type</span>
                <p>{detailProduct.type}</p>
              </div>
              <div>
                <span className="modal-label">Stock</span>
                <p>{detailProduct.stock ?? 0}</p>
              </div>
              <div>
                <span className="modal-label">Price</span>
                <p>{currencyFormatter.format(detailProduct.price ?? 0)}</p>
              </div>
              <div>
                <span className="modal-label">Description</span>
                <p>{detailProduct.description || '-'}</p>
              </div>
            </div>
          </div>
          <div className="modal-backdrop" onClick={closeDetailModal} aria-hidden="true" />
        </div>
      )}
    </div>
  )
}

export default App
