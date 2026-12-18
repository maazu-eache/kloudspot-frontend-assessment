import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Alert, Button, Card, Col, Container, Form, InputGroup, Row, Spinner } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated) {
    const redirectTo = location.state?.from?.pathname || '/dashboard';
    return <Navigate to={redirectTo} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    setSubmitting(true);
    try {
      await login(email, password);
      const redirectTo = location.state?.from?.pathname || '/dashboard';
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid credentials. Please check your email and password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-shell d-flex align-items-center py-4 px-2">
      <div className="login-grid-bg" />
      <Container className="position-relative" style={{ zIndex: 1 }}>
        <Row className="justify-content-center">
          <Col lg={11} xl={10}>
            <Card className="login-card overflow-hidden border-0">
              <Row className="g-0">
                <Col
                  lg={6}
                  className="login-brand-panel p-4 p-lg-5 d-flex flex-column justify-content-between"
                >
                  <div>
                    <div className="d-inline-flex align-items-center gap-3 bg-white rounded-3 px-3 py-2 mb-4 shadow-sm">
                      <img
                        src="/kloudspot-logo.png"
                        alt="Kloudspot"
                        style={{ height: 38, width: 'auto', objectFit: 'contain' }}
                      />
                      <span className="badge rounded-pill badge-soft-primary">CROWD AI</span>
                    </div>

                    <h1 className="fw-bold fs-2 lh-sm mb-3">
                      Intelligent Crowd &amp; Venue Operations
                    </h1>
                    <p className="text-white-50 mb-4 lh-base" style={{ maxWidth: 420 }}>
                      Real-time spatial occupancy, footfall velocity, visitor dwell analytics, and instant zone-level security alerts in one unified command center.
                    </p>

                    <Row className="g-2 mb-4">
                      <Col sm={6}>
                        <div className="login-feature-tile">
                          <div className="d-flex align-items-center gap-2 mb-1">
                            <span className="live-dot" />
                            <span className="small fw-semibold text-white">Live Telemetry</span>
                          </div>
                          <div className="text-white-50" style={{ fontSize: '0.78rem' }}>
                            Socket.IO sub-second occupancy &amp; alerts
                          </div>
                        </div>
                      </Col>
                      <Col sm={6}>
                        <div className="login-feature-tile">
                          <div className="d-flex align-items-center gap-2 mb-1">
                            <i className="bi bi-graph-up-arrow text-info" />
                            <span className="small fw-semibold text-white">Trend Insights</span>
                          </div>
                          <div className="text-white-50" style={{ fontSize: '0.78rem' }}>
                            Hourly occupancy &amp; demographic curves
                          </div>
                        </div>
                      </Col>
                      <Col sm={6}>
                        <div className="login-feature-tile">
                          <div className="d-flex align-items-center gap-2 mb-1">
                            <i className="bi bi-building-check text-info" />
                            <span className="small fw-semibold text-white">Multi-Site Ready</span>
                          </div>
                          <div className="text-white-50" style={{ fontSize: '0.78rem' }}>
                            Zone-by-zone capacity &amp; security levels
                          </div>
                        </div>
                      </Col>
                      <Col sm={6}>
                        <div className="login-feature-tile">
                          <div className="d-flex align-items-center gap-2 mb-1">
                            <i className="bi bi-shield-lock text-info" />
                            <span className="small fw-semibold text-white">Audit Trail</span>
                          </div>
                          <div className="text-white-50" style={{ fontSize: '0.78rem' }}>
                            Paginated entry/exit &amp; dwell logs
                          </div>
                        </div>
                      </Col>
                    </Row>
                  </div>

                  <div className="pt-3 border-top border-white border-opacity-10 d-flex align-items-center justify-content-between small text-white-50">
                    <span>Kloudspot Situational Intelligence</span>
                    <span>v1.0 Enterprise</span>
                  </div>
                </Col>

                <Col lg={6} className="bg-white p-4 p-sm-5 d-flex flex-column justify-content-center">
                  <div className="mx-auto w-100" style={{ maxWidth: 400 }}>
                    <div className="mb-4">
                      <span className="badge rounded-pill badge-soft-primary px-3 py-1 mb-2">
                        <i className="bi bi-shield-check me-1" />
                        Authorized Access
                      </span>
                      <h3 className="fw-bold mb-1">Welcome back</h3>
                      <p className="text-secondary small mb-0">
                        Sign in with your tenant credentials to open the Crowd Management console.
                      </p>
                    </div>

                    {error && (
                      <Alert variant="danger" className="d-flex align-items-center gap-2 py-2 small" role="alert">
                        <i className="bi bi-exclamation-triangle-fill flex-shrink-0" />
                        <span>{error}</span>
                      </Alert>
                    )}

                    <Form onSubmit={handleSubmit} noValidate>
                      <Form.Group className="mb-3" controlId="loginEmail">
                        <Form.Label className="small fw-semibold text-secondary">
                          Email Address
                        </Form.Label>
                        <InputGroup className="login-input-group">
                          <InputGroup.Text>
                            <i className="bi bi-envelope" />
                          </InputGroup.Text>
                          <Form.Control
                            type="email"
                            placeholder="name@company.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            autoComplete="email"
                            disabled={submitting}
                            required
                          />
                        </InputGroup>
                      </Form.Group>

                      <Form.Group className="mb-4" controlId="loginPassword">
                        <Form.Label className="small fw-semibold text-secondary">
                          Password
                        </Form.Label>
                        <InputGroup className="login-input-group">
                          <InputGroup.Text>
                            <i className="bi bi-lock" />
                          </InputGroup.Text>
                          <Form.Control
                            type={showPassword ? 'text' : 'password'}
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            autoComplete="current-password"
                            disabled={submitting}
                            required
                          />
                          <Button
                            type="button"
                            variant="outline-secondary"
                            onClick={() => setShowPassword((prev) => !prev)}
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                            disabled={submitting}
                          >
                            <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`} />
                          </Button>
                        </InputGroup>
                      </Form.Group>

                      <Button
                        type="submit"
                        className="btn-brand w-100 py-2 fw-semibold rounded-3"
                        disabled={submitting}
                      >
                        {submitting ? (
                          <>
                            <Spinner animation="border" size="sm" className="me-2" />
                            Authenticating...
                          </>
                        ) : (
                          <>
                            Sign In to Dashboard <i className="bi bi-arrow-right ms-1" />
                          </>
                        )}
                      </Button>
                    </Form>

                    <div className="mt-4 pt-3 border-top text-center text-muted" style={{ fontSize: '0.78rem' }}>
                      <i className="bi bi-lock-fill me-1 text-brand" />
                      Protected by JWT Bearer Authentication
                    </div>
                  </div>
                </Col>
              </Row>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
}
