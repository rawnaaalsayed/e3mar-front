import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useProperties } from '../context/PropertiesContext'
import { getRegionName } from '../data/siteData'
import { formatPrice } from '../utils/distance'
import PropertyForm from '../components/admin/PropertyForm'
import ChangePasswordForm from '../components/admin/ChangePasswordForm'

export default function AdminDashboard() {
  const { isAuthenticated, logout } = useAuth()
  const { properties, loading, error, addProperty, updateProperty, deleteProperty } = useProperties()
  const navigate = useNavigate()
  const [editing, setEditing] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [showPasswordForm, setShowPasswordForm] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/admin', { replace: true })
    }
  }, [isAuthenticated, navigate])

  if (!isAuthenticated) return null

  async function handleAdd(data) {
    setSaving(true)
    try {
      await addProperty(data)
      setShowForm(false)
    } catch (err) {
      alert(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleUpdate(data) {
    setSaving(true)
    try {
      await updateProperty(editing.id, data)
      setEditing(null)
    } catch (err) {
      alert(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id, title) {
    if (!window.confirm(`هل تريد حذف "${title}"؟`)) return
    try {
      await deleteProperty(id)
      if (editing?.id === id) setEditing(null)
    } catch (err) {
      alert(err.message)
    }
  }

  return (
    <div className="admin-page">
      <header className="admin-header">
        <div className="admin-header-inner">
          <div className="admin-brand">
            <img src="/logo.svg" alt="" className="logo-icon" />
            <div>
              <h1>لوحة التحكم</h1>
              <span>{properties.length} عقار</span>
            </div>
          </div>
          <div className="admin-header-actions">
            <Link to="/" className="btn btn-outline btn-sm">عرض الموقع</Link>
            <button className="btn btn-gold btn-sm" onClick={() => { setShowForm(true); setEditing(null) }}>
              + إضافة عقار
            </button>
            <button className="btn btn-outline btn-sm" onClick={() => setShowPasswordForm((v) => !v)}>
              🔒 كلمة المرور
            </button>
            <button className="btn btn-outline btn-sm" onClick={() => { logout(); navigate('/admin') }}>
              خروج
            </button>
          </div>
        </div>
      </header>

      <main className="admin-main container">
        {error && <p className="form-error">{error}</p>}

        {showPasswordForm && <ChangePasswordForm />}

        {(showForm || editing) && (
          <PropertyForm
            initial={editing}
            onSubmit={editing ? handleUpdate : handleAdd}
            onCancel={() => { setShowForm(false); setEditing(null) }}
            saving={saving}
          />
        )}

        {loading ? (
          <p className="admin-empty">جاري تحميل العقارات...</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>الصورة</th>
                  <th>العنوان</th>
                  <th>المنطقة</th>
                  <th>النوع</th>
                  <th>السعر</th>
                  <th>الحالة</th>
                  <th>إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {properties.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <img src={p.image} alt="" className="admin-thumb" />
                    </td>
                    <td>{p.title}</td>
                    <td>{getRegionName(p.regionId)}</td>
                    <td>{p.type}</td>
                    <td>{formatPrice(p.price)}</td>
                    <td>
                      <span className={`status-badge ${p.status}`}>
                        {p.status === 'sold' ? 'مباع' : 'متاح'}
                      </span>
                    </td>
                    <td className="admin-actions">
                      <button
                        className="btn-icon edit"
                        onClick={() => { setEditing(p); setShowForm(false) }}
                        title="تعديل"
                      >
                        ✏️
                      </button>
                      <button
                        className="btn-icon delete"
                        onClick={() => handleDelete(p.id, p.title)}
                        title="حذف"
                      >
                        🗑️
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {properties.length === 0 && (
              <p className="admin-empty">لا توجد عقارات. أضيفي عقاراً جديداً.</p>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
