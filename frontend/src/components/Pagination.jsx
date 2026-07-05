export default function Pagination({ 
  currentPage, 
  totalPages, 
  onPageChange, 
  itemsPerPage = 10,
  totalItems = 0
}) {
  if (totalPages <= 1) return null

  const pageNumbers = []
  const maxPagesToShow = 5
  let startPage = Math.max(1, currentPage - Math.floor(maxPagesToShow / 2))
  let endPage = Math.min(totalPages, startPage + maxPagesToShow - 1)

  if (endPage - startPage < maxPagesToShow - 1) {
    startPage = Math.max(1, endPage - maxPagesToShow + 1)
  }

  for (let i = startPage; i <= endPage; i++) {
    pageNumbers.push(i)
  }

  return (
    <div className="pagination-container">
      <div className="pagination-info">
        Showing page {currentPage} of {totalPages} ({totalItems} total items)
      </div>
      
      <div className="pagination-controls">
        <button
          className="btn btn-small"
          onClick={() => onPageChange(1)}
          disabled={currentPage === 1}
        >
          ⟨⟨ First
        </button>
        <button
          className="btn btn-small"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
        >
          ⟨ Previous
        </button>

        <div className="page-numbers">
          {startPage > 1 && (
            <>
              <button
                className="btn btn-small page-btn"
                onClick={() => onPageChange(1)}
              >
                1
              </button>
              {startPage > 2 && <span className="pagination-ellipsis">...</span>}
            </>
          )}

          {pageNumbers.map(page => (
            <button
              key={page}
              className={`btn btn-small page-btn ${page === currentPage ? 'active' : ''}`}
              onClick={() => onPageChange(page)}
            >
              {page}
            </button>
          ))}

          {endPage < totalPages && (
            <>
              {endPage < totalPages - 1 && <span className="pagination-ellipsis">...</span>}
              <button
                className="btn btn-small page-btn"
                onClick={() => onPageChange(totalPages)}
              >
                {totalPages}
              </button>
            </>
          )}
        </div>

        <button
          className="btn btn-small"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
        >
          Next ⟩
        </button>
        <button
          className="btn btn-small"
          onClick={() => onPageChange(totalPages)}
          disabled={currentPage === totalPages}
        >
          Last ⟩⟩
        </button>
      </div>
    </div>
  )
}
