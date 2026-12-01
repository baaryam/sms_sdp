
function AdminDashboard({ user, onLogout }) {
  return (
    <div className="container-fluid min-vh-100 bg-light">
      <nav className="navbar navbar-dark bg-primary px-4">
        <span className="navbar-brand fw-bold">
          GMMS Admin
        </span>

        <button
          className="btn btn-outline-light"
          onClick={onLogout}
        >
          Logout
        </button>
      </nav>

      <div className="container py-5">
        <h2 className="fw-bold">Admin Dashboard</h2>

        <p className="text-muted">
          Welcome to the GMMS School Management System.
        </p>

        <div className="row g-4 mt-3">
          <div className="col-md-4">
            <div className="card shadow-sm border-0">
              <div className="card-body">
                <h5>Staff Management</h5>
                <p className="text-muted">
                  Manage school staff and teachers.
                </p>
              </div>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card shadow-sm border-0">
              <div className="card-body">
                <h5>Student Management</h5>
                <p className="text-muted">
                  Manage student records and enrollments.
                </p>
              </div>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card shadow-sm border-0">
              <div className="card-body">
                <h5>Academic Management</h5>
                <p className="text-muted">
                  Manage classes and academic years.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4">
          <p>
            Signed in as: <strong>{user?.role}</strong>
          </p>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
