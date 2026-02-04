import { faHistory } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Card, Table, Container, Row, Col, CardBody, Input } from "reactstrap";
import ReactPaginate from "react-paginate";
import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";
import authHeader from "../../services/auth-header";
import OperationHistory from "./OperationHistory";

const FarmersList = () => {
  const history=useNavigate();
  const BaseAPI = process.env.REACT_APP_SERVER_URL;
  const [farmerDataList, setFarmerDataList] = useState([]);
  // const [currentPage, setCurrentPage] = useState(1);
  const [pageCount, setpageCount] = useState("");
  const [query, setQuery] = useState("");
  let size = 10;
  let currentPage=1;

  useEffect(() => {
    const token = localStorage.getItem('user');
      if (!token) {
      console.log('Redirecting to login page');
      history('/');
    }});

  //list of farmer for 1st page
  useEffect(() => {
    const getComments = async () => {
      const res = await fetch(
        `${BaseAPI}/api/farmer/page/?page=1&size=${size}`,
        {
          method: "GET",
          headers: authHeader(),
        }
      );
      const data = await res.json();
      setFarmerDataList(data.farmer);
      setpageCount(data.total);
    };
    getComments();
  }, [size,currentPage]);

  //list of farmer in accordance with current page and size
  const FetchFarmer = (currentPage) => {
    fetch(`${BaseAPI}/api/farmer/page/?page=${currentPage}&size=${size}`, {
      method: "GET",
      headers: authHeader(),
    }).then((listOfMachine) => {
      listOfMachine.json().then((datalist) => {
        setFarmerDataList(datalist.farmer);
        setpageCount(datalist.total);
      });
    });
  };


  //function for handling page click
  const handlePageClick = (data) => {
    const newPage = data.selected + 1;
    localStorage.setItem("page", JSON.stringify(newPage));
    currentPage=newPage;
    if (query.trim().length === 0) {
      FetchFarmer(newPage);
    } else {
      filterBySearch(query);
    }
  };

  //counting the number of page
  const nPages = Math.ceil(pageCount / size);

  //function for search filter
    var filterBySearch = async (name) => {
      try{
      const res = await fetch(
        `${BaseAPI}/api/farmer/farmerSearch/data?firstName=${name}&page=${currentPage}&size=${size}`,
        {
          method: "GET",
          headers: authHeader(),
        }
      );
      const data = await res.json();
      if (!data.data || data.data.length === 0) {
        const errorMessage=data.message||"Farmer not found";
        alert(errorMessage);
        setQuery("");
      } else {
        setFarmerDataList(data.data);
        setpageCount(data.total);
      } 
    } catch (error) {
    console.error("Error searching machines:", error);
  }
 }
  
    const handleNameInputChange = (event) => {
      setQuery(event.target.value);
    };

  useEffect(() => {
    if (query.trim().length === 0) {
      FetchFarmer(currentPage);
    }
  }, [query,currentPage]);


  return (
    <>
      <Col lg="12">
        <Container fluid lg="12">
          <Col lg="12">
            <Row>
              {/* Sidebar */}
              <Col className="start-end  bg-white" lg="2">
                <Sidebar />
              </Col>

              {/* Header */}
              <Col className="end-start" lg="10">
                <Header />

                {/* Body */}
                <Col>
                  <Col>
                    <Row>
                      <Col xs="12">
                        <Card className="rounded-0 p-4">
                          <Col className="m-2">
                            <Row>
                              <Col xs="4">
                                <h3>
                                  <b>Farm-Machine-History</b>
                                </h3>
                              </Col>
                              <Col xs="4">&nbsp;</Col>
                              <Col xs="4">
                                <Input
                                  placeholder="enter at least 3 charachter to search farmer name"
                                  type="text"
                                  value={query}
                                  className={`Input3`}
                                  onChange={handleNameInputChange}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                      e.preventDefault();
                                      filterBySearch(query);
                                    }
                                  }}
                                ></Input>
                              </Col>
                            </Row>
                          </Col>
                          <CardBody className="p-4">
                            <Table
                              className="align-items-center table-flush"
                              id="table-to-xls"
                              responsive
                              bordered
                            >
                              <thead>
                                <tr>
                                  <th>Farmer Name</th>
                                  <th>Farmer Id</th>
                                  <th>Contact</th>
                                  <th>History</th>
                                </tr>
                              </thead>
                              {farmerDataList.map((item) => (
                                <tbody>
                                  <tr>
                                    <td style={{ color: "green" }}>
                                      <strong>{item.firstName}</strong>
                                    </td>
                                    <td style={{ color: "green" }}>
                                      <strong>{item.farmerId}</strong>
                                    </td>
                                    <td style={{ color: "green" }}>
                                      <strong>{item.contact}</strong>
                                    </td>
                                    <td>
                                      <OperationHistory props={item} />
                                    </td>
                                  </tr>
                                </tbody>
                              ))}
                            </Table>
                            <br />
                            <ReactPaginate
                              previousLabel={"< previous"}
                              nextLabel={"next >"}
                              breakLabel={"..."}
                              pageCount={nPages}
                              marginPagesDisplayed={2}
                              pageRangeDisplayed={3}
                              onPageChange={handlePageClick}
                              containerClassName={
                                "pagination justify-content-center"
                              }
                              pageClassName={"page-item"}
                              pageLinkClassName={"page-link"}
                              previousClassName={"page-item"}
                              previousLinkClassName={"page-link"}
                              nextClassName={"page-item"}
                              nextLinkClassName={"page-link"}
                              breakClassName={"page-item"}
                              breakLinkClassName={"page-link"}
                              activeClassName={"active"}
                            />
                          </CardBody>
                        </Card>
                      </Col>
                    </Row>
                  </Col>
                </Col>
              </Col>
            </Row>
          </Col>
        </Container>
      </Col>
    </>
  );
};

export default FarmersList;
