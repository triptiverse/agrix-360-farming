import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Button,
  Card,
  Table,
  Container,
  Row,
  Col,
  FormGroup,
  Label,
  Input,
} from "reactstrap";
import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";
// import ReactHtmlTableToExcel from "react-html-table-to-excel";
import authHeader from "../../services/auth-header";
import ReactPaginate from "react-paginate";
import MachineView from "./MachineView";
import MachineEdit from "./MachineEdit";

const MachineList = () => {
  const history =useNavigate();
  const BaseAPI = process.env.REACT_APP_SERVER_URL;
  const [machineList, setMachineList] = useState([]);
  const [pageCount, setpageCount] = useState(0);
  const [livePage, setLivePage] = useState(0);
  // const [currentPage, setCurrentPage] = useState(1);
  const [query, setQuery] = useState("");

  let size = 10;
  let currentPage = 1;

  useEffect(() => {
    const token = localStorage.getItem('user');
      if (!token) {
      console.log('Redirecting to login page');
      history('/');
    }});

  //list of machine for 1st page
  useEffect(() => {
    const getComments = async () => {
      const res = await fetch(
        `${BaseAPI}/api/machine/page/?page=1&size=${size}`,
        {
          method: "GET",
          headers: authHeader(),
        }
      );
      const data = await res.json();
      setMachineList(data.machine);
      setpageCount(data.total);
    };

    getComments();
  }, [size,currentPage]);

  
  //list of machine in accordance with current page and size
  const FetchMachine = (currentPage) => {
    fetch(`${BaseAPI}/api/machine/page/?page=${currentPage}&size=${size}`, {
      method: "GET",
      headers: authHeader(),
    }).then((listOfMachine) => {
      listOfMachine.json().then((datalist) => {
        if (datalist.machine.length == 0 && currentPage > 1) {
          FetchMachine(currentPage - 1);
          return;
        }
        const activeMachines = datalist.machine.filter(machine => machine.status === 'active' || !machine.status); 
        setMachineList(activeMachines);
        setpageCount(datalist.total);
      });
    });
  };

  //props of view/edit Modal
  const handleUpdate = () => {
    FetchMachine(livePage);
  };

 //function for handling page click
const handlePageClick = (data) => {
  const newPage = data.selected + 1;
  localStorage.setItem("page", JSON.stringify(newPage));
  currentPage=newPage;
  setLivePage(newPage);
  if (query.trim().length === 0) {
    FetchMachine(newPage);
  } else {
    filterBySearch(query);
  }
};


  //counting number of pages
  const nPages = Math.ceil(pageCount / size);


  //function for search filter by implementCode
  // if (query.toString().length >= 2) {
    var filterBySearch = async (query) => {
      try {
      const res = await fetch(
        `${BaseAPI}/api/machine/machineSearch/data?implementCode=${query}&page=${currentPage}&size=${size}`,
        {
          method: "GET",
          headers: authHeader(),
        }
      );
      const data = await res.json();
      if (!data.data || data.data.length === 0) {
        const errorMessage=data.message||"Implement Code not found";
        alert(errorMessage);
        setQuery("");
      } else {
        setMachineList(data.data);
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
      FetchMachine(currentPage);
    }
  }, [query]);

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
                              <Col xs="2">
                                <h4>
                                  <b>Machine</b>
                                </h4>
                              </Col>
                              <Col xs="5">
                                </Col>
                                <Col xs="3">
                                <FormGroup className="row">
                                  <Input
                                    id="example-text-input"
                                    placeholder="Search by Implement code"
                                    type="text"
                                    // value={query}
                                    // onChange={(e) => {
                                    //   setQuery(e.target.value);
                                    //   filterBySearch();
                                    // }}
                                    value={query}
                                          onChange={handleNameInputChange}
                                          onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                              e.preventDefault();
                                              filterBySearch(query);
                                            }
                                          }}
                                  ></Input>
                                </FormGroup>
                              </Col>
                              <Col xs="1">
                                <Link to={"/machine-register"}>
                                  <Button color="success">Add</Button>
                                </Link>
                              </Col>
                              {/* <Col xs="1">
                                <ReactHtmlTableToExcel
                                  id="test-table-xls-button"
                                  className="download-table-xls-button btn btn-success mb-3"
                                  table="table-to-xls"
                                  filename="tablexls"
                                  sheet="tablexls"
                                  buttonText="Export"
                                />
                              </Col> */}
                              <Col xs="1">&nbsp;</Col>
                            </Row>
                          </Col>

                          <Table id="table-to-xls" responsive>
                            <thead>
                              <tr>
                                <th>Implement Code</th>
                                <th>Cluster Code</th>
                                <th> Machine Brand</th>
                                <th>IMEI No</th>
                                <th>SIM No</th>
                                <th>Action</th>
                              </tr>
                            </thead>

                            {machineList.map((item) => (
                              <tbody>
                                <tr>
                                  <td style={{ color: "green" }}>
                                    <strong>{item.implementCode}</strong>
                                  </td>
                                  <td>{item.cluster}</td>
                                  <td>{item.machineBrand}</td>
                                  <td>{item.imieNo}</td>
                                  <td>{item.simNo}</td>
                                  <td>
                                  <div style={{ display: 'inline-block' }}>
                                    <MachineView
                                      props={item}
                                      handleUpdate={handleUpdate}
                                    />
                                    </div>&nbsp;&nbsp;&nbsp;&nbsp;
                                    <div style={{ display: 'inline-block' }}>
                                    <MachineEdit
                                      props={item}
                                      handleUpdate={handleUpdate}
                                      livePage={livePage}
                                    />
                                    </div>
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

export default MachineList;
