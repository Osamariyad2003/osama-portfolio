import { Component } from "react";
import { Link } from "react-router-dom";

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="page error-boundary" role="alert">
          <p className="mono error-boundary__code">ERROR</p>
          <h1 className="error-boundary__headline">
            Something went wrong loading this view.
          </h1>
          <Link
            className="mono error-boundary__link"
            to="/"
            onClick={() => this.setState({ hasError: false })}
          >
            ← Back home
          </Link>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
