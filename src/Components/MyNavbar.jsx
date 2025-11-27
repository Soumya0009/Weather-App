import React from "react";
import {
  Navbar,
  Container,
  Form,
  Button,
  FormControl,
  InputGroup
} from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";
import SearchIcon from "@mui/icons-material/Search";
import "./MyNavbar.css";
import logo from '../assets/logo.png';

function MyNavbar() {
  return (
    <Navbar bg="dark" variant="dark" expand="lg" className="shadow-sm px-3">
      <Container fluid>
        <Navbar.Brand className="fw-bold text-info">
          <img src ={logo} alt="Weather App Logo" style={{ width: '80px', height: '50px', marginRight: '10px' }} />
        </Navbar.Brand>

        <Form className="d-flex ms-auto" style={{ maxWidth: "450px", width: "100%" }}>
          <InputGroup>
            <FormControl
              type="text"
              placeholder="Search city or location..."
              className="transparent-input text-light"
              style={{
                backgroundColor: "rgba(255, 255, 255, 0.1)",
                border: "1px solid #17a2b8",
                color: "white",
                borderRadius: "25px",
                paddingLeft: "15px",
                paddingRight: "45px",
                height: "45px",
              }}
            />
            <Button
              type="submit"
              variant="link"
              style={{
                position: "absolute",
                right: "10px",
                top: "50%",
                transform: "translateY(-50%)",
                background: "transparent",
                border: "none",
                padding: "0",
                cursor: "pointer",
              }}
            >
              <SearchIcon style={{ color: "#1793b8ff", fontSize: "1.6rem" }} />
            </Button>
          </InputGroup>
        </Form>
      </Container>
    </Navbar>
  );
}

export default MyNavbar;
