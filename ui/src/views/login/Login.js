import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import React, { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import {
  Button,
  Card,
  Col,
  Container,
  Form,
  Input,
  InputGroup,
  InputGroupText,
  Label,
  Row,
} from "reactstrap";
import { faEnvelope } from "@fortawesome/free-regular-svg-icons";
import { faLock } from "@fortawesome/free-solid-svg-icons";
import AuthService from "../../services/auth.service";
import Logo from "../../assets/image/logo-gif.gif";
import { Image } from "react-bootstrap";

const Login = () => {
  const history = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [incorrectUsername, setIncorrectUsername] = useState(false);
  const [invalidPassword, setInvalidPassword] = useState(false);

  const handleInputChange = () => {
    setMessage("");
    setIncorrectUsername(false);
    setInvalidPassword(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      LoginUser(e);
    }
  };

  const LoginUser = async (e) => {
    e.preventDefault();
    setLoading(true);
  
    try {
      const response = await AuthService.Login(email, password);
      const userObject = await response.json();
      setLoading(false);
  
      if (userObject.accessToken) {
        localStorage.setItem("user", JSON.stringify(userObject));
        setMessage("");
        if (e.type === "submit") {
          history("/dashboard");
        }
      } else {
        const resMessage = userObject && userObject.message;
        setMessage(
          resMessage || "Login failed. Please check your credentials."
        );
        if (resMessage === "User Not found.") {
          setIncorrectUsername(true);
          setInvalidPassword(false);
        } else if (resMessage === "Invalid Password!") {
          setInvalidPassword(true);
          setIncorrectUsername(false);
        } else {
          setIncorrectUsername(false);
          setInvalidPassword(false);
        }
      }
    } catch (error) {
      console.error("Login failed:", error);
      setLoading(false);
      setMessage("Login failed. Please check your credentials."); // Set a generic error message for unexpected errors
      setIncorrectUsername(false);
      setInvalidPassword(false);
    }
  };
    return (
    <>
      <Col lg="12">
        <Container fluid className="bg-header" style={{ marginLeft: "0px" }}>
          <Col lg="12" className="text-white p-4"></Col>
          <Col lg="12" className="text-white p-3">
            <Col className="text-center col">
              <Image className="sidebar-image" src={Logo} />
            </Col>
          </Col>
          <Col className="Container">
            <Form onSubmit={LoginUser}>
              <Row>
                <Col xs="5"></Col>
                <Col xs="3" style={{ marginLeft: "-63px" }}>
                  <Card>
                    <Col lg="10" className="p-3 m-4">
                      <InputGroup>
                        <InputGroupText className="bg-white border-end text-black">
                          <Col className="fs-5">
                            <FontAwesomeIcon icon={faEnvelope} />
                          </Col>
                        </InputGroupText>
                        <Input
                          className="border-start-0"
                          placeholder="Username / Email Id"
                          type="email"
                          onKeyDown={handleKeyDown}
                          onChange={(e) =>{ handleInputChange(); setEmail(e.target.value)}}
                          required
                        />
                      </InputGroup>{" "}
                      <br />
                      <InputGroup>
                        <InputGroupText className="bg-white border-end text-black">
                          <Col className="fs-5">
                            <FontAwesomeIcon icon={faLock} />
                          </Col>
                        </InputGroupText>
                        <Input
                          className="border-start-0"
                          placeholder="Password"
                          type="password"
                          onKeyDown={handleKeyDown}
                          onChange={(e) => {handleInputChange(); setPassword(e.target.value)}}
                          required
                        />
                      </InputGroup>{" "}
                      <br />
                      <Col className="text-center">
                        {/* <Link to="/dashboard"></Link> */}
                        <Button type="submit" className="bg-success text-white">
                          Login
                        </Button>
                      </Col>
                      <Col className="astarick">
                        &nbsp;<p style={{ color: "red" }}>{message}</p>
                      </Col>
                    </Col>
                  </Card>
                </Col>
                <Col xs="3" className="p-2"></Col>
              </Row>
            </Form>
          </Col>
        </Container>
        <Container fluid className="section">
          <Col xs="3" className="p-2"></Col>
        </Container>
      </Col>
    </>
  );
};

export default Login;
