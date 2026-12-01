
import { useState } from 'react';
import API_BASE_URL from './api/api';
import AdminDashboard from './components/AdminDashboard';

function App() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [userProfile, setUserProfile] = useState(null);

  const handleLogin = async (e) => {
  e.preventDefault();

  setLoading(true);
  setError('');

  try {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email,
        password,
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || 'Login failed');
    }

    // Support common response structures
    const loginData = result.data || result;

    const accessToken =
      loginData.access_token ||
      loginData.session?.access_token;

    const refreshToken =
      loginData.refresh_token ||
      loginData.session?.refresh_token;

    if (!accessToken) {
      throw new Error('Login succeeded but no access token was returned');
    }

    // Store tokens for authenticated API requests
    localStorage.setItem('access_token', accessToken);

    if (refreshToken) {
      localStorage.setItem('refresh_token', refreshToken);
    }

    const profile = loginData.profile || loginData.user || loginData;

setUserProfile(profile);

console.log('Logged-in profile:', profile);
alert('Login successful!');

  } catch (err) {
    setError(err.message || 'Unable to connect to the server');
  } finally {
    setLoading(false);
  }
};

{error && (
  <div className="alert alert-danger" role="alert">
    {error}
  </div>
)}


if (userProfile?.role === 'Admin') {
  return (
    <AdminDashboard
      user={userProfile}
      onLogout={() => {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        setUserProfile(null);
      }}
    />
  );
}




  return (
    <div className="container-fluid min-vh-100 bg-light">
      <div className="row min-vh-100">

        {/* Left side */}
        <div className="col-lg-6 d-none d-lg-flex flex-column
          justify-content-center align-items-center bg-primary text-white p-5">

          <h1 className="fw-bold">GMMS</h1>
          <h3 className="mt-3">School Management System</h3>

          <p className="text-center mt-3">
            A digital platform for managing school activities,
            academic information, and communication.
          </p>
        </div>

        {/* Right side */}
        <div className="col-lg-6 d-flex justify-content-center
          align-items-center p-4">

          <div className="card shadow border-0 w-100"
            style={{ maxWidth: '450px' }}>

            <div className="card-body p-4 p-md-5">

              <h2 className="fw-bold mb-2">Welcome Back</h2>
              <p className="text-muted mb-4">
                Sign in to your GMMS account
              </p>

              <form onSubmit={handleLogin}>

                <div className="mb-3">
                  <label className="form-label">Email Address</label>
                  <input
                    type="email"
                    className="form-control form-control-lg"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="mb-4">
                  <label className="form-label">Password</label>
                  <input
                    type="password"
                    className="form-control form-control-lg"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary btn-lg w-100"
                  disabled={loading}
                >
                  {loading ? 'Signing in...' : 'Sign In'}
                </button>

              </form>

              <p className="text-muted text-center small mt-4 mb-0">
                GMMS School Management System
              </p>

            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

export default App;
