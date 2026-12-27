import { Navbar, Container } from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";
import "./MyNavbar.css";
import logo from "../assets/logo.png";
import SearchBox from "./SearchBox";

function MyNavbar({ onSelect, onLocate }) {
  return (
    <Navbar bg="dark" variant="dark" className="shadow-sm px-3">
      <Container fluid>
        <Navbar.Brand className="fw-bold text-info">
          <img src={logo} alt="Weather App Logo" style={{ width: "80px", height: "50px", marginRight: "10px" }} />
        </Navbar.Brand>
        <SearchBox onSelect={onSelect} onLocate={onLocate} />
      </Container>
    </Navbar>
  );
}

export default MyNavbar;
