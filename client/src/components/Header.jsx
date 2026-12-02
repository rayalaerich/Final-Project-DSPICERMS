import { NavLink } from "react-router-dom";

export default function Header() {
  return (
    <header className="site-header">
      <a className="skip-link" href="#main">Skip to main content</a>
      <div className="brand">
        <img src="/psu_logo.png" alt="Partido State University seal" />
        <div>
          <small>PSU – GOA CAMPUS</small>
          <strong>Payment and Document Release</strong>
        </div>
      </div>
      <nav className="nav" aria-label="Main">
        <NavLink to="/" end>Transactions</NavLink>
        <NavLink to="/transactions/new">Register payment</NavLink>
      </nav>
    </header>
  );
}
