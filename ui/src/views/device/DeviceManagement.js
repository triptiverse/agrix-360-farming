import React, { useEffect, useState } from "react";
import Moment from "react-moment";
import {
  Button,
  Card,
  CloseButton,
  Col,
  Container,
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownToggle,
  Input,
  Popover,
  PopoverBody,
  Row,
  Table,
  Modal,
  ModalHeader,
  ModalBody
} from "reactstrap";
import Header from "../../components/Header";
import Sidebar from "../../components/Sidebar";
import authHeader from "../../services/auth-header";
import ReactPaginate from "react-paginate";
import EditMachineHistory from "./EditMachineHistory";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPencilAlt, faTrash } from "@fortawesome/free-solid-svg-icons";
// import { farmMachine } from "../../../../server/app/";

const DeviceManagement = (props) => {
  const BaseAPI = process.env.REACT_APP_SERVER_URL;
  const [machine, setManchine] = useState([]);
  const [pageCount, setpageCount] = useState([]);
  const [livePage, setLivePage] = useState();
  const [nestedModal, setNestedModal] = useState(false);
  const [closeAll, setCloseAll] = useState(false);
  const [modal, setModal] = useState(false);
  const [deleteMachineId, setDeleteMachineId] = useState();
  const handleMachineHistory = (machineData) => {
    console.log("Machine History Clicked:", machineData);
    // Future: Navigate or show modal here
  };
  const [query, setQuery] = useState("");
  const [cropTypeList, setCropTypeList] = useState([]);
  const [cluster, setCluster] = useState([]);

  let size = 10;

  const toggle = () => setModal(!modal);
  const toggleNested = () => {
    setNestedModal(!nestedModal);
    setCloseAll(false);
  };
  //function for current page machinelist
  let currentPage = 1;
  useEffect(() => {
    const getComments = async () => {
      const res = await fetch(
        `${BaseAPI}/api/farm-machine/page/?page=${currentPage}&size=${size}`,
        {
          method: "GET",
          headers: authHeader(),
        }
      );
      const data = await res.json();
      setManchine(data.farmMachine);
      setpageCount(data.total);
    };

    getComments();
  }, [size, currentPage]);

  const handleUpdate = (livePage) => {
    GetMachineHistory(livePage);
  };

  //function for fetching current page data
  const GetMachineHistory = (currentPage) => {
    setManchine({});
    fetch(
      `${BaseAPI}/api/farm-machine/page/?page=${currentPage}&size=${size}`,
      {
        method: "GET",
        headers: authHeader(),
      }
    ).then((machineData) => {
      machineData.json().then((datalist) => {
        setManchine(datalist.farmMachine);
        setpageCount(datalist.total);
      });
    });
  };

  const toggleAll = () => {
    setNestedModal(!nestedModal);
    setCloseAll(true);
  };

  //delete machine record
  const DeleteMachineRecord = (machineId) => {
    Swal.fire({
      title: "Do you want to Delete Record",
      showCancelButton: true,
      confirmButtonColor: "#00722a",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes",
    }).then((result) => {
      if (result.isConfirmed) {
        fetch(`${BaseAPI}/api/farm-machine/${machineId}`, {
          method: "DELETE",
          headers: authHeader(),
        })
          .then((res) => {
            if (res.status === 200) {
              Swal.fire({
                title: "Deleted!",
                text: "Your Machine Record has been deleted.",
                icon: "success",
              });
            }
            handleUpdate(livePage);
          })
          .catch((error) => {
            console.error("Error deleting machine record: ", error);
            Swal.fire({
              title: "Error",
              text: "Failed to delete the record.",
              icon: "error",
            });
          });
      }
    });
  };

  //hooks call for croptype dropdown
  useEffect(() => {
    fetch(`${BaseAPI}/api/croptype`, {
      method: "GET",
      headers: authHeader(),
    }).then((cropLists) => {
      cropLists.json().then((data) => {
        setCropTypeList(data);
      });
    });
  }, []);

  const handleNameInputChange = (event) => {
    setQuery(event.target.value);
  };

  const filterBySearch = async (query) => {
    try {
      const res = await fetch(
        `${BaseAPI}/api/farm-machine/machineSearch/data?machineId=${query}&page=${currentPage}&size=${size}`,
        {
          method: "GET",
          headers: authHeader(),
        }
      );
      const data = await res.json();
      if (!data.data || data.data.length === 0) {
        const errorMessage = data.message || "Machine-Id not found.";
        alert(errorMessage);
        setQuery("");
      } else {
        setManchine(data.data);
        setpageCount(data.total);
      }
    } catch (error) {
      console.error("Error searching machines:", error);
    }
  };

  useEffect(() => {
    if (query.trim().length === 0) {
      GetMachineHistory(currentPage);
    }
  }, [query]);


  //function for handling page click
  // const handlePageClick = (data) => {
  //   console.log(data.selected);
  //   let currentPage = data.selected + 1;
  //   localStorage.setItem("page", JSON.stringify(currentPage));
  //   const value = GetMachineHistory(currentPage);
  // };

  const handlePageClick = (data) => {
    let newPage = data.selected + 1;
    localStorage.setItem("page", JSON.stringify(newPage));
    currentPage = newPage;
    setLivePage(newPage)
    if (query.trim().length === 0) {
      GetMachineHistory(newPage);
    } else {
      filterBySearch(query);
    }
  };

  useEffect(() => {
    fetch(`${BaseAPI}/api/cluster`, {
      method: "GET",
      headers: authHeader(),
    }).then((cluster) => {
      cluster.json().then((data) => {
        setCluster(data);
      });
    });
  }, []);

  const nPages = Math.ceil(pageCount / size);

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
                  <Card className="rounded-0 p-4">
                    <Col xs="4">
                      <h4>
                        <b>Machine History</b>
                      </h4>
                    </Col>
                    <Row>
                      <Col xs="7">
                        <Link to={"/machine-history-init"}>
                          <Button color="success">Add</Button>
                        </Link>

                      </Col>
                      <Col xs="5">
                        <Input
                          id="example-text-input"
                          placeholder="Enter at least 3 character to search Machine-Id"
                          type="text"
                          className={`small-input left-aligned-input`}
                          //  value={query}
                          //  onChange={(e) => {
                          //  setQuery(e.target.value);
                          //  filterBySearch();
                          //  }}
                          value={query}
                          onChange={handleNameInputChange}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              filterBySearch(query);
                            }
                          }}
                        >
                        </Input>
                      </Col>
                    </Row>
                    <br />
                    <Table border>
                      <thead>
                        <tr>
                          <th style={{ color: "black" }}>Machine-Id</th>
                          <th style={{ color: "black" }}>Cluster-Id</th>
                          <th style={{ color: "black" }}>Attachment-Id</th>
                          <th style={{ color: "black" }}>Driver-Id</th>
                          <th style={{ color: "black" }}>Farmer Id</th>
                          <th style={{ color: "black" }}>Plot Id</th>
                          <th style={{ color: "black", width: "130px" }}>Schedule Date</th>
                          {/* <th style={{ color: "black" }}>Service Date</th> */}
                          <th style={{ color: "black" }}>Start Time</th>
                          <th style={{ color: "black" }}>Stop Time</th>
                          <th style={{ color: "black" }}>CropType</th>
                          <th style={{ color: "black" }}>Operation</th>
                          <th style={{ color: "black" }}>Machine History</th>
                          {/* <th><i class="bi bi-trash"></i></th> */}
                        </tr>
                      </thead>
                      {machine.length > 0 && machine.map((machineData, index) => (
                        <tbody>
                          <tr key={index}>
                            <td style={{ color: "green" }}><strong>{machineData.machineId}</strong></td>
                            <td>{machineData.clusterId}</td>
                            <td>{machineData.attachmentId}</td>
                            <td>{machineData.driverId}</td>
                            <td>{machineData.farmerId}</td>
                            <td>{machineData.plotId}</td>
                            <td style={{ width: "130px" }}>
                              <Moment format="MMM DD YYYY">
                                {machineData.scheduleDate}
                              </Moment>
                            </td>
                            {/* <td>
                              <Moment format="MMM DD YYYY">
                                {machineData.startTime}
                              </Moment>
                            </td> */}
                            <td>
                              <Moment format="HH:mm:ss">
                                {machineData.startTime}
                              </Moment>
                            </td>
                            <td>
                              <Moment format="HH:mm:ss">{machineData.stopTime}</Moment>
                            </td>
                            <td>{machineData.cropTypeVal}</td>
                            <td>
                             <Button
                               color="secondary"
                               onClick={() => handleMachineHistory(machineData)}
                             >
                               Machine History
                           </Button>
                        </td>

                            <td>
                              <Row>
                                <Col md="4">
                                  <EditMachineHistory
                                    props={machineData}
                                    cluster={cluster}
                                    handleUpdate={handleUpdate}
                                    cropTypeList={cropTypeList}
                                    livePage={livePage}
                                  />
                                </Col>
                                <Col md="4">
                                  <FontAwesomeIcon
                                    icon={faTrash}
                                    className="sidebar-text"
                                    onClick={() => DeleteMachineRecord(machineData._id)}
                                  />
                                </Col>
                              </Row>
                            </td>
                          </tr>
                        </tbody>
                      ))}
                    </Table>
                    <Modal size="md" isOpen={modal} toggle={toggle}>
                      <ModalHeader toggle={toggle}>
                        <Link to={"/device-management"}>
                          <Button color="danger" onClick={() => { toggleNested(); }}>Delete</Button>
                        </Link>
                      </ModalHeader>
                      <ModalBody>
                      </ModalBody>
                    </Modal>
                    <br />
                    <ReactPaginate
                      previousLabel={"< previous"}
                      nextLabel={"next >"}
                      breakLabel={"..."}
                      pageCount={nPages}
                      marginPagesDisplayed={2}
                      pageRangeDisplayed={3}
                      onPageChange={handlePageClick}
                      containerClassName={"pagination justify-content-center"}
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
              </Col>
            </Row>
          </Col>
        </Container>
      </Col>
    </>
  );
};

export default DeviceManagement;
