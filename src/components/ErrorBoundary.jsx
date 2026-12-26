import { Component } from 'react'
import { LotusMark } from './Ornament.jsx'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, info) {
    if (import.meta.env?.DEV) {
      console.error('ErrorBoundary caught a render error:', error, info)
    }
  }

  componentDidUpdate(prevProps) {
    if (this.state.hasError && this.props.resetKey !== prevProps.resetKey) {
      this.setState({ hasError: false })
    }
  }

  handleReload = () => window.location.reload()

  handleGoHome = () => {
    this.setState({ hasError: false })
    window.location.hash = '#/'
  }

  render() {
    if (!this.state.hasError) return this.props.children

    return (
      <section className="error-boundary" role="alert" aria-live="assertive">
        <div className="card error-boundary-card">
          <LotusMark size={34} />
          <h1>Something went wrong</h1>
          <p className="meta">
            An unexpected display error interrupted this view. Please reload or return home.
          </p>
          <div className="actions center">
            <button type="button" className="btn" onClick={this.handleReload}>Reload Page</button>
            <button type="button" className="btn ghost" onClick={this.handleGoHome}>Go Home</button>
          </div>
        </div>
      </section>
    )
  }
}
