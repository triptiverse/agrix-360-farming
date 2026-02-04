import React, { useEffect, useState } from "react";
import {
  faChartBar,
  faChartPie,
  faUserAlt,
  faUsers,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Link, useNavigate } from "react-router-dom";
import {
  Card,
  CardBody,
  CardTitle,
  Col,
  DropdownItem,
  DropdownMenu,
  DropdownToggle,
  Media,
  Nav,
  Row,
  UncontrolledDropdown,
} from "reactstrap";
import authHeader, { clearAuthToken } from "../services/auth-header";
import { getProfileName } from "../services/auth-header";
import Spinner from "./Spinner";
const Header = () => {
  const history=useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const toggle = () => setDropdownOpen((prevState) => !prevState);

  const [commonStat, setCommonStat] = useState([]);
  const BaseAPI = process.env.REACT_APP_SERVER_URL;
  const [plotAreas, setPlotAreas] = useState([]);
  const [loading, setLoading] = useState(false);

  //hooks call for dashboard API
  useEffect(() => {
    setLoading(true);
    fetch(`${BaseAPI}/api/dashboard`, {
      method: "GET",
      headers: authHeader(),
    }).then((listOfCommon) => {
      listOfCommon.json().then((datalist) => {
        setCommonStat(datalist);
      }).catch((error) => {
        console.error('Error fetching dashboard data:', error);
      })
      .finally(() => {
        setLoading(false);
      });
    });
   
  }, []);

  //hooks call for calculating total area
  useEffect(() => {
    setLoading(true);
    fetch(`${BaseAPI}/api/plot`, {
      headers: authHeader(),
    }).then((data) => {
      data.json().then((data) => {
        var arealist = [];
        for (var i of data) {
          arealist.push(i.areaOfPlot);
        }
        setPlotAreas(arealist);
      });
    }).catch((error) => {
      console.error('Error fetching plot data:', error);
    })
    .finally(() => {
      setLoading(false);
    });
  }, []);

  //calculating sum of total area
  let Total = 0;
  plotAreas.forEach((i) => {
    Total += parseFloat(i);
  });
  let finalArea = Total.toFixed(2);

  const handleLogout = () => {
    clearAuthToken();
    history("/");
  };

  return (
    <>
      <Col className="bg-headers">
        <Nav className="p-2 text-white">
          <Col xs="12">
            <Row>
              <Col xs="10">&nbsp;</Col>
              <Col>
                <UncontrolledDropdown nav>
                  <DropdownToggle className="pr-0" nav>
                  <Media className="align-items-center">
                      <Media className="ml-2 d-none text-end d-lg-block">
                        {
                          <span className="mb-0 text-sm text-white">
                            <FontAwesomeIcon
                              icon={faUserAlt}
                              className="fs-5 rounded-5 p-2 border"
                            />
                            <br />
                          </span>
                        }
                      </Media>
                    </Media>
                  </DropdownToggle>
                  <DropdownMenu className="dropdown-menu-arrow" end>
                    <DropdownItem className="noti-title" header tag="div">
                      <h6 className="text-overflow m-0">Welcome!</h6>
                      <div style={{fontSize:"17px"}}>
                      <small><b>{getProfileName()}</b></small>
                      </div>
                    </DropdownItem>
                    <DropdownItem divider />
                    <DropdownItem href="#" onClick={handleLogout}>
                      <i className="ni ni-user-run" />
                      <Link to="/" className="text-black sidebar-text">
                        <span className="text-black sidebar-text">Logout</span>
                      </Link>
                    </DropdownItem>
                  </DropdownMenu>
                </UncontrolledDropdown>
              </Col>
            </Row>
          </Col>
        </Nav>
        <Col className="p-2 pb-4" xs="12">
          <Row>
            <Col>
              <Card className="p-2 me-4 ms-4">
                <CardBody>
                  <Row>
                    <Col className="p-0">
                      <CardTitle
                        tag="h6"
                        className="text-uppercase small  text-black"
                      >
                        Total Cluster
                      </CardTitle>
                      <span className="h6 font-weight-bold mb-0">
                        {/* XXX,XXX */}
                        {commonStat.clusterStat}
                      </span>
                    </Col>

                    <Col className="col-sm-5 text-center vh-50">
                      <label className="bg-danger rounded-circle shadow" style={{height:'57px',width:'56px'}}>
                        <div className="icon icon-shape text-white">
                          <FontAwesomeIcon icon={faChartBar}  style={{paddingTop:'20px'}}/>
                        </div>
                      </label>
                    </Col>
                  </Row>
                </CardBody>
              </Card>
            </Col>
            <Col>
              <Card className="p-2 me-4 ms-4">
                <CardBody>
                  <Row>
                    <Col className="p-0">
                      <CardTitle
                        tag="h6"
                        className="text-uppercase small  text-black"
                      >
                        Total Farmer
                      </CardTitle>
                      <span className="h6 font-weight-bold mb-0">
                        {/* XXX,XXX */}
                        {commonStat.farmerStat}
                      </span>
                    </Col>
                    <Col className="col-sm-5 text-center vh-50">
                      <label className="bg-warning rounded-circle shadow" style={{height:'57px',width:'56px'}}>
                        <Col className="icon icon-shape  text-white" >
                          <FontAwesomeIcon icon={faUsers} style={{paddingTop:'20px'}} />
                        </Col>
                      </label>
                    </Col>
                  </Row>
                </CardBody>
              </Card>
            </Col>
            <Col>
              <Card className="p-2 me-4 ms-4">
                <CardBody>
                  <Row>
                    <Col className="p-0">
                      <CardTitle
                        tag="h6"
                        className="text-uppercase small  text-black"
                      >
                        Total Plot
                      </CardTitle>
                      <span className="h6 font-weight-bold mb-0">
                        {/* XXX,XXX */}
                        {commonStat.plotStat}
                      </span>
                    </Col>
                    <Col className="col-sm-5 text-center vh-50">
                      <label className="bg-plot rounded-circle shadow " style={{height:'57px',width:'56px'}}>
                        <Col className="icon icon-shape  text-white " >
                          <FontAwesomeIcon icon={faChartPie} style={{paddingTop:'20px'}} />
                        </Col>
                      </label>
                    </Col>
                  </Row>
                </CardBody>
              </Card>
            </Col>
            <Col>
              <Card className="p-2 me-4 ms-4">
                <CardBody>
                  <Row>
                    <Col className="p-0">
                      <CardTitle
                        tag="h6"
                        className="text-uppercase small  text-black"
                      >
                        total area
                      </CardTitle>
                      <span className="h6 font-weight-bold mb-0">
                      {commonStat.totalArea} acre
                      </span>
                    </Col>
                    <Col className="col-sm-5 text-center vh-50">
                      <label className="bg-danger rounded-circle shadow" style={{height:'57px',width:'56px'}}>
                        <Col className="icon icon-shape  text-white ">
                          <FontAwesomeIcon icon={faChartBar} style={{paddingTop:'20px'}}/>
                        </Col>
                      </label>
                    </Col>
                  </Row>
                </CardBody>
              </Card>
            </Col>
          </Row>
        </Col>
      </Col>
      {loading && <Spinner />}
    </>
  );
};

export default Header;
