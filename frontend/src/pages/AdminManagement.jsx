import { useState, useEffect } from 'react'
import {
  getAdminStudents,
  getAdminFaculty,
  getAdminDepartments,
  getAdminSubjects,
  getAdminClasses,
  createStudent,
  updateStudent,
  deleteStudent,
  createFaculty,
  updateFaculty,
  deleteFaculty,
  createDepartment,
  updateDepartment,
  deleteDepartment,
  createSubject,
  updateSubject,
  deleteSubject,
  createClassSection,
  updateClassSection,
  deleteClassSection
} from '../api'
import Spinner from '../components/Spinner'
import EmptyState from '../components/EmptyState'
import ConfirmModal from '../components/ConfirmModal'
import SkeletonLoader from '../components/SkeletonLoader'
import SearchFilters from '../components/SearchFilters'
import BulkActions from '../components/BulkActions'
import UserProfile from '../components/UserProfile'
import FormErrors from '../components/FormErrors'
import Pagination from '../components/Pagination'
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts'
import { useDebounce } from '../hooks/useDebounce'
import { usePagination } from '../hooks/usePagination'
import { validateForm, validators } from '../utils/validation'

export default function AdminManagement() {
  const semesters = ['1-1', '1-2', '2-1', '2-2', '3-1', '3-2', '4-1', '4-2']
  const [tab, setTab] = useState('students')
  const [students, setStudents] = useState([])
  const [faculty, setFaculty] = useState([])
  const [departments, setDepartments] = useState([])
  const [subjects, setSubjects] = useState([])
  const [classes, setClasses] = useState([])
  const [loading, setLoading] = useState(false)
  const [editForm, setEditForm] = useState(null)
  const [createForm, setCreateForm] = useState({})
  const [createFormErrors, setCreateFormErrors] = useState({})
  const [editFormErrors, setEditFormErrors] = useState({})
  const [statusMessage, setStatusMessage] = useState('')
  const [statusType, setStatusType] = useState('') // success or error
  const [confirmModal, setConfirmModal] = useState(null)
  const [filters, setFilters] = useState({})
  const [searchTerm, setSearchTerm] = useState('')
  const debouncedSearch = useDebounce(searchTerm, 300)
  const [selectedItems, setSelectedItems] = useState([])
  const [viewProfile, setViewProfile] = useState(null)

  // Define getFilteredData before using it
  const getFilteredData = () => {
    let data = []
    if (tab === 'students') data = students
    else if (tab === 'faculty') data = faculty
    else if (tab === 'departments') data = departments
    else if (tab === 'subjects') data = subjects
    else if (tab === 'classes') data = classes

    return data.filter(item => {
      const searchMatch = !filters.search ||
        item.full_name?.toLowerCase().includes(filters.search.toLowerCase()) ||
        item.email?.toLowerCase().includes(filters.search.toLowerCase()) ||
        item.student_id?.toLowerCase().includes(filters.search.toLowerCase()) ||
        item.name?.toLowerCase().includes(filters.search.toLowerCase()) ||
        item.code?.toLowerCase().includes(filters.search.toLowerCase())

      const branchMatch = !filters.branch || item.branch === filters.branch
      const yearMatch = !filters.year || item.year === filters.year
      const statusMatch = !filters.status || item.status === filters.status

      return searchMatch && branchMatch && yearMatch && statusMatch
    })
  }

  // Pagination
  const filteredStudents = getFilteredData()
  const paginationStudents = usePagination(filteredStudents, 10)
  const paginationFaculty = usePagination(filteredStudents, 10)

  useKeyboardShortcuts({
    Escape: () => {
      if (editForm) setEditForm(null)
      if (confirmModal) setConfirmModal(null)
      if (viewProfile) setViewProfile(null)
    }
  })

  useEffect(() => {
    setEditForm(null)
    setStatusMessage('')
    setSelectedItems([])
    setCreateFormErrors({})
    setEditFormErrors({})
    loadData()
  }, [tab])

  // Update filters when search term changes
  useEffect(() => {
    setFilters(prev => ({ ...prev, search: debouncedSearch }))
  }, [debouncedSearch])

  async function loadData() {
    setLoading(true)
    try {
      if (tab === 'students') {
        const data = await getAdminStudents()
        setStudents(data)
      } else if (tab === 'faculty') {
        const data = await getAdminFaculty()
        setFaculty(data)
      } else if (tab === 'departments') {
        const data = await getAdminDepartments()
        setDepartments(data)
      } else if (tab === 'subjects') {
        const data = await getAdminSubjects()
        setSubjects(data)
      } else if (tab === 'classes') {
        const data = await getAdminClasses()
        setClasses(data)
      }
    } catch (err) {
      console.error('Error loading data:', err)
    }
    setLoading(false)
  }

  async function handleDelete(type, id) {
    setConfirmModal({
      title: 'Confirm Delete',
      message: `Are you sure you want to delete this ${type}? This action cannot be undone.`,
      onConfirm: async () => {
        try {
          if (type === 'student') await deleteStudent(id)
          else if (type === 'faculty') await deleteFaculty(id)
          else if (type === 'department') await deleteDepartment(id)
          else if (type === 'subject') await deleteSubject(id)
          else if (type === 'class') await deleteClassSection(id)
          setStatusMessage('Record deleted successfully.')
          setStatusType('success')
          setTimeout(() => setStatusMessage(''), 3000)
          loadData()
        } catch (err) {
          console.error('Delete error:', err)
          setStatusMessage(err.message || 'Delete failed. Check console for details.')
          setStatusType('error')
        }
        setConfirmModal(null)
      },
      onCancel: () => setConfirmModal(null),
      isDangerous: true
    })
  }

  async function handleBulkDelete() {
    const type = tab.slice(0, -1) // Remove 's' from plural
    setConfirmModal({
      title: 'Confirm Bulk Delete',
      message: `Are you sure you want to delete ${selectedItems.length} ${type}${selectedItems.length !== 1 ? 's' : ''}? This action cannot be undone.`,
      onConfirm: async () => {
        try {
          for (const id of selectedItems) {
            if (type === 'student') await deleteStudent(id)
            else if (type === 'faculty') await deleteFaculty(id)
            else if (type === 'department') await deleteDepartment(id)
            else if (type === 'subject') await deleteSubject(id)
            else if (type === 'class') await deleteClassSection(id)
          }
          setStatusMessage(`${selectedItems.length} records deleted successfully.`)
          setStatusType('success')
          setSelectedItems([])
          setTimeout(() => setStatusMessage(''), 3000)
          loadData()
        } catch (err) {
          console.error('Bulk delete error:', err)
          setStatusMessage(err.message || 'Bulk delete failed. Check console for details.')
          setStatusType('error')
        }
        setConfirmModal(null)
      },
      onCancel: () => setConfirmModal(null),
      isDangerous: true
    })
  }

  async function handleEdit(type, id, data) {
    try {
      // Validate based on type
      let errors = {}
      if (type === 'student') {
        errors = validateForm(data, {
          full_name: validators.fullName,
          email: validators.email,
          branch: validators.branch,
          year: validators.year
        })
        if (Object.keys(errors).length > 0) {
          setEditFormErrors(errors)
          return
        }
      }

      if (type === 'student') await updateStudent(id, data)
      else if (type === 'faculty') await updateFaculty(id, data)
      else if (type === 'department') await updateDepartment(id, data)
      else if (type === 'subject') await updateSubject(id, data)
      else if (type === 'class') await updateClassSection(id, data)
      
      setEditForm(null)
      setEditFormErrors({})
      setStatusMessage('Record updated successfully.')
      setStatusType('success')
      setTimeout(() => setStatusMessage(''), 3000)
      loadData()
    } catch (err) {
      console.error('Edit error:', err)
      setStatusMessage(err.message || 'Update failed. Check console for details.')
      setStatusType('error')
    }
  }

  async function handleCreate(type, data) {
    try {
      // Validate based on type
      let errors = {}
      if (type === 'student') {
        errors = validateForm(data, {
          student_id: validators.studentId,
          full_name: validators.fullName,
          email: validators.email,
          password: validators.password,
          branch: validators.branch,
          year: validators.year
        })
        if (Object.keys(errors).length > 0) {
          setCreateFormErrors(errors)
          return
        }
      } else if (type === 'faculty') {
        errors = validateForm(data, {
          full_name: validators.fullName,
          email: validators.email,
          password: validators.password,
          department: validators.department
        })
        if (Object.keys(errors).length > 0) {
          setCreateFormErrors(errors)
          return
        }
      }

      if (type === 'student') await createStudent(data)
      else if (type === 'faculty') await createFaculty(data)
      else if (type === 'department') await createDepartment(data)
      else if (type === 'subject') await createSubject(data)
      else if (type === 'class') await createClassSection(data)
      
      setCreateForm({})
      setCreateFormErrors({})
      setStatusMessage('Successfully created new record.')
      setStatusType('success')
      setTimeout(() => setStatusMessage(''), 3000)
      loadData()
    } catch (err) {
      console.error('Create error:', err)
      setStatusMessage(err.message || 'Create failed. Check console for details.')
      setStatusType('error')
    }
  }

  const handleSelectItem = (id) => {
    setSelectedItems(prev =>
      prev.includes(id)
        ? prev.filter(itemId => itemId !== id)
        : [...prev, id]
    )
  }

  const handleSelectAll = () => {
    const filteredData = getFilteredData()
    setSelectedItems(
      selectedItems.length === filteredData.length
        ? []
        : filteredData.map(item => item.id)
    )
  }

  const bulkActions = [
    {
      key: 'delete',
      label: 'Delete Selected',
      icon: '🗑️',
      variant: 'btn-danger',
      requiresConfirmation: true,
      confirmTitle: 'Confirm Bulk Delete',
      confirmMessage: `Are you sure you want to delete ${selectedItems.length} selected items? This action cannot be undone.`,
      isDangerous: true
    }
  ]

  return (
    <main className="dashboard-page">
      <section className="hero-card">
        <h1>Admin Management</h1>
        <p>Manage students, faculty, departments, and subjects</p>
      </section>

      <section className="tabs">
        {['students', 'faculty', 'departments', 'subjects', 'classes'].map((t) => (
          <button
            key={t}
            className={`tab-btn ${tab === t ? 'active' : ''}`}
            onClick={() => setTab(t)}
          >
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </section>

      {viewProfile && (
        <section className="card">
          <UserProfile
            userId={viewProfile.id}
            userType={viewProfile.type}
            onClose={() => setViewProfile(null)}
          />
        </section>
      )}

      {(tab === 'students' || tab === 'faculty') && !viewProfile && (
        <SearchFilters
          filters={filters}
          onFiltersChange={setFilters}
          showBranch={tab === 'students'}
          showYear={tab === 'students'}
          showStatus={true}
        />
      )}

      {selectedItems.length > 0 && !viewProfile && (
        <BulkActions
          selectedItems={selectedItems}
          onBulkAction={(action, items) => {
            if (action === 'delete') handleBulkDelete()
          }}
          actions={bulkActions}
        />
      )}

      {editForm && (
        <section className="card" style={{ marginBottom: '1rem', borderColor: '#3498db' }}>
          <h2>Edit {editForm.type.charAt(0).toUpperCase() + editForm.type.slice(1)}</h2>
          <div className="form-grid" style={{ gap: '1rem', marginBottom: '1rem' }}>
            {editForm.type === 'student' && (
              <>
                <div>
                  <label>Full Name</label>
                  <input
                    type="text"
                    value={editForm.data.full_name || ''}
                    onChange={(e) => setEditForm({ ...editForm, data: { ...editForm.data, full_name: e.target.value } })}
                  />
                </div>
                <div>
                  <label>Email</label>
                  <input
                    type="email"
                    value={editForm.data.email || ''}
                    onChange={(e) => setEditForm({ ...editForm, data: { ...editForm.data, email: e.target.value } })}
                  />
                </div>
                <div>
                  <label>Branch</label>
                  <select
                    value={editForm.data.branch || ''}
                    onChange={(e) => setEditForm({ ...editForm, data: { ...editForm.data, branch: e.target.value } })}
                  >
                    <option value="">Select branch</option>
                    <option value="CSE">CSE</option>
                    <option value="EE">EE</option>
                    <option value="ECE">ECE</option>
                    <option value="AIML">AIML</option>
                  </select>
                </div>
                <div>
                  <label>Year</label>
                  <select
                    value={editForm.data.year || ''}
                    onChange={(e) => setEditForm({ ...editForm, data: { ...editForm.data, year: e.target.value } })}
                  >
                    <option value="">Select year</option>
                    {semesters.map((item) => (
                      <option key={item} value={item}>{item}</option>
                    ))}
                  </select>
                </div>
              </>
            )}
            {editForm.type === 'faculty' && (
              <>
                <div>
                  <label>Full Name</label>
                  <input
                    type="text"
                    value={editForm.data.full_name || ''}
                    onChange={(e) => setEditForm({ ...editForm, data: { ...editForm.data, full_name: e.target.value } })}
                  />
                </div>
                <div>
                  <label>Email</label>
                  <input
                    type="email"
                    value={editForm.data.email || ''}
                    onChange={(e) => setEditForm({ ...editForm, data: { ...editForm.data, email: e.target.value } })}
                  />
                </div>
                <div>
                  <label>Department</label>
                  <input
                    type="text"
                    value={editForm.data.department || ''}
                    onChange={(e) => setEditForm({ ...editForm, data: { ...editForm.data, department: e.target.value } })}
                  />
                </div>
              </>
            )}
            {editForm.type === 'department' && (
              <>
                <div>
                  <label>Name</label>
                  <input
                    type="text"
                    value={editForm.data.name || ''}
                    onChange={(e) => setEditForm({ ...editForm, data: { ...editForm.data, name: e.target.value } })}
                  />
                </div>
                <div>
                  <label>Description</label>
                  <input
                    type="text"
                    value={editForm.data.description || ''}
                    onChange={(e) => setEditForm({ ...editForm, data: { ...editForm.data, description: e.target.value } })}
                  />
                </div>
              </>
            )}
            {editForm.type === 'subject' && (
              <>
                <div>
                  <label>Code</label>
                  <input
                    type="text"
                    value={editForm.data.code || ''}
                    onChange={(e) => setEditForm({ ...editForm, data: { ...editForm.data, code: e.target.value } })}
                  />
                </div>
                <div>
                  <label>Title</label>
                  <input
                    type="text"
                    value={editForm.data.title || ''}
                    onChange={(e) => setEditForm({ ...editForm, data: { ...editForm.data, title: e.target.value } })}
                  />
                </div>
              </>
            )}
            {editForm.type === 'class' && (
              <>
                <div>
                  <label>Name</label>
                  <input
                    type="text"
                    value={editForm.data.name || ''}
                    onChange={(e) => setEditForm({ ...editForm, data: { ...editForm.data, name: e.target.value } })}
                  />
                </div>
                <div>
                  <label>Year</label>
                  <input
                    type="text"
                    value={editForm.data.year || ''}
                    onChange={(e) => setEditForm({ ...editForm, data: { ...editForm.data, year: e.target.value } })}
                  />
                </div>
                <div>
                  <label>Section</label>
                  <input
                    type="text"
                    value={editForm.data.section || ''}
                    onChange={(e) => setEditForm({ ...editForm, data: { ...editForm.data, section: e.target.value } })}
                  />
                </div>
              </>
            )}
          </div>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button
              className="btn btn-primary"
              onClick={() => handleEdit(editForm.type, editForm.id, editForm.data)}
            >
              Save Changes
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => setEditForm(null)}
            >
              Cancel
            </button>
          </div>
        </section>
      )}

      {tab === 'students' && !viewProfile && (
        <>
          <section className="card">
            <h2>Add New Student</h2>
            <div className="form-grid" style={{ gap: '1rem', marginBottom: '1rem' }}>
              <div>
                <label>Student ID</label>
                <input
                  type="text"
                  value={createForm.student_id || ''}
                  onChange={(e) => setCreateForm({ ...createForm, student_id: e.target.value })}
                  placeholder="Enter student ID"
                />
              </div>
              <div>
                <label>Full Name</label>
                <input
                  type="text"
                  value={createForm.full_name || ''}
                  onChange={(e) => setCreateForm({ ...createForm, full_name: e.target.value })}
                  placeholder="Enter full name"
                />
              </div>
              <div>
                <label>Email</label>
                <input
                  type="email"
                  value={createForm.email || ''}
                  onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                  placeholder="Enter email"
                />
              </div>
              <div>
                <label>Password</label>
                <input
                  type="password"
                  value={createForm.password || ''}
                  onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
                  placeholder="Enter password"
                />
              </div>
              <div>
                <label>Branch</label>
                <select
                  value={createForm.branch || ''}
                  onChange={(e) => setCreateForm({ ...createForm, branch: e.target.value })}
                >
                  <option value="">Select branch</option>
                  <option value="CSE">CSE</option>
                  <option value="EE">EE</option>
                  <option value="ECE">ECE</option>
                  <option value="AIML">AIML</option>
                </select>
              </div>
              <div>
                <label>Year</label>
                <select
                  value={createForm.year || ''}
                  onChange={(e) => setCreateForm({ ...createForm, year: e.target.value })}
                >
                  <option value="">Select year</option>
                  {semesters.map((item) => (
                    <option key={item} value={item}>{item}</option>
                  ))}
                </select>
              </div>
            </div>
            <button
              className="btn btn-primary"
              onClick={() => handleCreate('student', {
                student_id: createForm.student_id,
                full_name: createForm.full_name,
                email: createForm.email,
                password: createForm.password,
                branch: createForm.branch,
                year: createForm.year,
              })}
              disabled={!createForm.student_id || !createForm.full_name || !createForm.email || !createForm.password || !createForm.year}
            >
              Create Student
            </button>
            {statusMessage && (
              <p className={`status-message ${statusType}`}>
                {statusMessage}
              </p>
            )}
            {Object.keys(createFormErrors).length > 0 && (
              <FormErrors errors={createFormErrors} />
            )}
          </section>

          <section className="table-card">
            <h2>Students ({getFilteredData().length})</h2>
            {loading ? (
              <SkeletonLoader type="table" count={5} />
            ) : getFilteredData().length === 0 ? (
              <EmptyState
                icon="👨‍🎓"
                title="No Students Found"
                message={filters.search || filters.branch || filters.year ? "No students match your current filters." : "No students have been added yet. Create your first student above."}
                action={filters.search || filters.branch || filters.year ? { label: "Clear Filters", onClick: () => setFilters({}) } : { label: "Add Student", onClick: () => document.querySelector('input[placeholder="Enter student ID"]').focus() }}
              />
            ) : (
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>
                        <input
                          type="checkbox"
                          checked={selectedItems.length === getFilteredData().length && getFilteredData().length > 0}
                          onChange={handleSelectAll}
                        />
                      </th>
                      <th>ID</th>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Branch</th>
                      <th>Year</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginationStudents.paginatedItems.map((s) => (
                      <tr key={s.id}>
                        <td>
                          <input
                            type="checkbox"
                            checked={selectedItems.includes(s.id)}
                            onChange={() => handleSelectItem(s.id)}
                          />
                        </td>
                        <td>{s.student_id}</td>
                        <td>{s.full_name}</td>
                        <td>{s.email}</td>
                        <td>{s.branch}</td>
                        <td>{s.year || '–'}</td>
                        <td>
                          <button className="btn btn-small" onClick={() => setViewProfile({ id: s.id, type: 'student' })}>👁️ View</button>
                          <button className="btn btn-small" onClick={() => setEditForm({ type: 'student', id: s.id, data: s })}>Edit</button>
                          <button className="btn btn-small btn-danger" onClick={() => handleDelete('student', s.id)}>Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {paginationStudents.totalPages > 1 && (
            <Pagination
              currentPage={paginationStudents.currentPage}
              totalPages={paginationStudents.totalPages}
              onPageChange={paginationStudents.goToPage}
            />
          )}
        </>
      )}

      {tab === 'faculty' && !viewProfile && (
        <>
          <section className="card">
            <h2>Add New Faculty</h2>
            <div className="form-grid" style={{ gap: '1rem', marginBottom: '1rem' }}>
              <div>
                <label>Full Name</label>
                <input
                  type="text"
                  value={createForm.full_name || ''}
                  onChange={(e) => setCreateForm({ ...createForm, full_name: e.target.value })}
                  placeholder="Enter full name"
                />
              </div>
              <div>
                <label>Email</label>
                <input
                  type="email"
                  value={createForm.email || ''}
                  onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                  placeholder="Enter email"
                />
              </div>
              <div>
                <label>Password</label>
                <input
                  type="password"
                  value={createForm.password || ''}
                  onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
                  placeholder="Enter password"
                />
              </div>
              <div>
                <label>Department</label>
                <input
                  type="text"
                  value={createForm.department || ''}
                  onChange={(e) => setCreateForm({ ...createForm, department: e.target.value })}
                  placeholder="Enter department"
                />
              </div>
            </div>
            <button
              className="btn btn-primary"
              onClick={() => handleCreate('faculty', {
                full_name: createForm.full_name,
                email: createForm.email,
                password: createForm.password,
                department: createForm.department,
              })}
              disabled={!createForm.full_name || !createForm.email || !createForm.password || !createForm.department}
            >
              Create Faculty
            </button>
            {statusMessage && (
              <p className={`status-message ${statusMessage.startsWith('Successfully') ? 'success' : 'error'}`}>
                {statusMessage}
              </p>
            )}
          </section>

          <section className="table-card">
            <h2>Faculty ({getFilteredData().length})</h2>
            {loading ? (
              <SkeletonLoader type="table" count={5} />
            ) : getFilteredData().length === 0 ? (
              <EmptyState
                icon="👨‍🏫"
                title="No Faculty Found"
                message={filters.search ? "No faculty members match your current filters." : "No faculty members have been added yet. Create your first faculty member above."}
                action={filters.search ? { label: "Clear Filters", onClick: () => setFilters({}) } : { label: "Add Faculty", onClick: () => document.querySelector('input[placeholder="Enter full name"]').focus() }}
              />
            ) : (
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>
                        <input
                          type="checkbox"
                          checked={selectedItems.length === getFilteredData().length && getFilteredData().length > 0}
                          onChange={handleSelectAll}
                        />
                      </th>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Department</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginationFaculty.paginatedItems.map((f) => (
                      <tr key={f.id}>
                        <td>
                          <input
                            type="checkbox"
                            checked={selectedItems.includes(f.id)}
                            onChange={() => handleSelectItem(f.id)}
                          />
                        </td>
                        <td>{f.full_name}</td>
                        <td>{f.email}</td>
                        <td>{f.department}</td>
                        <td>
                          <button className="btn btn-small" onClick={() => setViewProfile({ id: f.id, type: 'faculty' })}>👁️ View</button>
                          <button className="btn btn-small" onClick={() => setEditForm({ type: 'faculty', id: f.id, data: f })}>Edit</button>
                          <button className="btn btn-small btn-danger" onClick={() => handleDelete('faculty', f.id)}>Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {paginationFaculty.totalPages > 1 && (
            <Pagination
              currentPage={paginationFaculty.currentPage}
              totalPages={paginationFaculty.totalPages}
              onPageChange={paginationFaculty.goToPage}
            />
          )}
        </>
      )}

      {tab === 'departments' && !viewProfile && (
        <section className="table-card">
          <h2>Departments</h2>
          {loading ? (
            <SkeletonLoader type="table" count={3} />
          ) : departments.length === 0 ? (
            <EmptyState
              icon="🏢"
              title="No Departments"
              message="No departments have been created yet."
            />
          ) : (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Description</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {departments.map((d) => (
                    <tr key={d.id}>
                      <td>{d.name}</td>
                      <td>{d.description || 'N/A'}</td>
                      <td>
                        <button className="btn btn-small" onClick={() => setEditForm({ type: 'department', id: d.id, data: d })}>Edit</button>
                        <button className="btn btn-small btn-danger" onClick={() => handleDelete('department', d.id)}>Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {tab === 'subjects' && !viewProfile && (
        <section className="table-card">
          <h2>Subjects</h2>
          {loading ? (
            <SkeletonLoader type="table" count={3} />
          ) : subjects.length === 0 ? (
            <EmptyState
              icon="📚"
              title="No Subjects"
              message="No subjects have been created yet."
            />
          ) : (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Title</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {subjects.map((s) => (
                    <tr key={s.id}>
                      <td>{s.code}</td>
                      <td>{s.title}</td>
                      <td>
                        <button className="btn btn-small" onClick={() => setEditForm({ type: 'subject', id: s.id, data: s })}>Edit</button>
                        <button className="btn btn-small btn-danger" onClick={() => handleDelete('subject', s.id)}>Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {tab === 'classes' && !viewProfile && (
        <section className="table-card">
          <h2>Classes</h2>
          {loading ? (
            <SkeletonLoader type="table" count={3} />
          ) : classes.length === 0 ? (
            <EmptyState
              icon="🏫"
              title="No Classes"
              message="No classes have been created yet."
            />
          ) : (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Subject</th>
                    <th>Faculty</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {classes.map((c) => (
                    <tr key={c.id}>
                      <td>{c.name}</td>
                      <td>{c.subject?.title || 'N/A'}</td>
                      <td>{c.faculty?.full_name || 'N/A'}</td>
                      <td>
                        <button className="btn btn-small" onClick={() => setEditForm({ type: 'class', id: c.id, data: c })}>Edit</button>
                        <button className="btn btn-small btn-danger" onClick={() => handleDelete('class', c.id)}>Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      <ConfirmModal {...confirmModal} />
    </main>
  )
}
